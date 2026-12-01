// Removes the studio backdrop from the hero frame sequence.
// Usage: swiftc -O scripts/cutout.swift -o <bin> && <bin> <outDir> <frame.jpg>...
//
// Matte = background-difference (keeps screws and wires) + eroded macOS Vision foreground mask
// (keeps low-contrast interiors). Canvas size is unchanged so callout coordinates stay valid.
import CoreGraphics
import CoreVideo
import Foundation
import ImageIO
import UniformTypeIdentifiers
import Vision

let args = CommandLine.arguments
guard args.count >= 3 else { print("usage: cutout <outDir> <frame>..."); exit(1) }
let outDir = URL(fileURLWithPath: args[1])
let space = CGColorSpace(name: CGColorSpace.sRGB)!

func smooth(_ a: Float, _ b: Float, _ v: Float) -> Float {
    let t = min(1, max(0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)
}

/// Separable min filter.
func erode(_ m: [Float], _ w: Int, _ h: Int, _ r: Int) -> [Float] {
    var tmp = m, out = m
    for y in 0..<h { for x in 0..<w {
        var v: Float = 1
        for k in max(0, x - r)...min(w - 1, x + r) { v = min(v, m[y * w + k]) }
        tmp[y * w + x] = v
    } }
    for y in 0..<h { for x in 0..<w {
        var v: Float = 1
        for k in max(0, y - r)...min(h - 1, y + r) { v = min(v, tmp[k * w + x]) }
        out[y * w + x] = v
    } }
    return out
}

/// Gaussian elimination with partial pivoting.
func solve(_ A: inout [[Double]], _ b: inout [Double]) -> [Double] {
    let n = b.count
    for c in 0..<n {
        var p = c
        for r in c..<n where abs(A[r][c]) > abs(A[p][c]) { p = r }
        A.swapAt(c, p); b.swapAt(c, p)
        for r in (c + 1)..<max(c + 1, n) {
            let f = A[r][c] / A[c][c]
            for k in c..<n { A[r][k] -= f * A[c][k] }
            b[r] -= f * b[c]
        }
    }
    var x = [Double](repeating: 0, count: n)
    for r in stride(from: n - 1, through: 0, by: -1) {
        var s = b[r]
        for k in (r + 1)..<max(r + 1, n) { s -= A[r][k] * x[k] }
        x[r] = s / A[r][r]
    }
    return x
}

let degree = 6
func basis(_ x: Int, _ y: Int, _ w: Int, _ h: Int) -> [Double] {
    let u = Double(x) / Double(w) * 2 - 1, v = Double(y) / Double(h) * 2 - 1
    var up = [1.0], vp = [1.0]
    for _ in 0..<degree { up.append(up.last! * u); vp.append(vp.last! * v) }
    var t: [Double] = []
    for i in 0...degree { for j in 0...(degree - i) { t.append(up[i] * vp[j]) } }
    return t
}

func load(_ path: String) -> (image: CGImage, px: [UInt8]) {
    guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
          let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("cannot read \(path)"); exit(1) }
    var px = [UInt8](repeating: 0, count: img.width * img.height * 4)
    px.withUnsafeMutableBytes { buf in
        let ctx = CGContext(data: buf.baseAddress, width: img.width, height: img.height, bitsPerComponent: 8, bytesPerRow: img.width * 4,
                            space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        ctx.draw(img, in: CGRect(x: 0, y: 0, width: img.width, height: img.height))
    }
    return (img, px)
}

func visionMask(_ img: CGImage) -> [Float] {
    let w = img.width, h = img.height
    var vision = [Float](repeating: 0, count: w * h)
    let handler = VNImageRequestHandler(cgImage: img)
    let req = VNGenerateForegroundInstanceMaskRequest()
    do {
        try handler.perform([req])
        if let obs = req.results?.first {
            let mb = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
            CVPixelBufferLockBaseAddress(mb, .readOnly)
            let stride = CVPixelBufferGetBytesPerRow(mb) / 4
            let p = CVPixelBufferGetBaseAddress(mb)!.assumingMemoryBound(to: Float.self)
            for y in 0..<h { for x in 0..<w { vision[y * w + x] = p[y * stride + x] } }
            CVPixelBufferUnlockBaseAddress(mb, .readOnly)
        }
    } catch { print("vision failed: \(error)") }
    return vision
}

/// The camera and backdrop never move, so one smooth model is fitted from frames spread across the sequence.
/// Only pixels outside the Vision mask whose colour is plausibly backdrop are used.
func fitBackdrop(_ paths: [String]) -> [[Double]] {
    var samples: [(t: [Double], c: [Double], keep: Bool)] = []
    for path in paths {
        autoreleasepool {
            let f = load(path)
            let vision = visionMask(f.image)
            let w = f.image.width, h = f.image.height
            for y in Swift.stride(from: 2, to: h, by: 11) { for x in Swift.stride(from: 2, to: w, by: 11) {
                let i = y * w + x
                if vision[i] > 0.05 { continue }
                let r = Int(f.px[i * 4]), g = Int(f.px[i * 4 + 1]), b = Int(f.px[i * 4 + 2])
                if r > 36 || g > 52 || b > 76 || b + 3 < g || g + 3 < r { continue }
                samples.append((basis(x, y, w, h), [Double(r), Double(g), Double(b)], true))
            } }
        }
    }
    let m = samples[0].t.count
    var coef = [[Double]](repeating: [], count: 3)
    for pass in 0..<6 {
        for ch in 0..<3 {
            var A = [[Double]](repeating: [Double](repeating: 0, count: m), count: m)
            var b = [Double](repeating: 0, count: m)
            for s in samples where s.keep {
                for r in 0..<m { b[r] += s.t[r] * s.c[ch]; for c in r..<m { A[r][c] += s.t[r] * s.t[c] } }
            }
            for r in 0..<m { A[r][r] += 1e-6; for c in 0..<r { A[r][c] = A[c][r] } }
            coef[ch] = solve(&A, &b)
        }
        let limit = [24.0, 14, 9, 7, 6, 5][pass]
        var sum = 0.0, count = 0.0
        for k in samples.indices {
            var d = 0.0
            for ch in 0..<3 { var v = 0.0; for r in 0..<m { v += coef[ch][r] * samples[k].t[r] }; d = max(d, abs(v - samples[k].c[ch])) }
            samples[k].keep = d < limit
            if samples[k].keep { sum += d * d; count += 1 }
        }
        if pass == 5 { print("backdrop fit: rms", (sum / count).squareRoot(), "used", Int(count), "of", samples.count) }
    }
    return coef
}

let all = Array(args.dropFirst(2))
let backdrop = fitBackdrop((0..<7).map { all[$0 * (all.count - 1) / 6] })
let m = backdrop[0].count

for path in all {
    autoreleasepool {
        let url = URL(fileURLWithPath: path)
        let frame = load(path)
        let img = frame.image, px = frame.px
        let w = img.width, h = img.height, n = w * h
        // 1. Vision foreground mask
        let vision = visionMask(img)

        // 2. Background difference against the shared backdrop model
        var bg = [Float](repeating: 0, count: n * 3)
        for y in 0..<h { for x in 0..<w {
            let t = basis(x, y, w, h)
            for ch in 0..<3 { var v = 0.0; for r in 0..<m { v += backdrop[ch][r] * t[r] }; bg[(y * w + x) * 3 + ch] = Float(v) }
        } }
        // Per-frame exposure correction (the video has light sweeps): quadratic fit of the leftover difference
        var corr = [[Double]](repeating: [Double](repeating: 0, count: 6), count: 3)
        func quad(_ x: Int, _ y: Int) -> [Double] {
            let u = Double(x) / Double(w) * 2 - 1, v = Double(y) / Double(h) * 2 - 1
            return [1, u, v, u * u, u * v, v * v]
        }
        for limit in [22.0, 10, 6] {
            for ch in 0..<3 {
                var A = [[Double]](repeating: [Double](repeating: 0, count: 6), count: 6)
                var b = [Double](repeating: 0, count: 6)
                for y in Swift.stride(from: 3, to: h, by: 6) { for x in Swift.stride(from: 3, to: w, by: 6) {
                    let i = y * w + x
                    if vision[i] > 0.05 { continue }
                    let t = quad(x, y)
                    var prior = 0.0; for r in 0..<6 { prior += corr[ch][r] * t[r] }
                    let res = Double(px[i * 4 + ch]) - Double(bg[i * 3 + ch])
                    if abs(res - prior) > limit { continue }
                    for r in 0..<6 { b[r] += t[r] * res; for c in 0..<6 { A[r][c] += t[r] * t[c] } }
                } }
                for r in 0..<6 { A[r][r] += 1e-6 }
                corr[ch] = solve(&A, &b)
            }
        }
        var diff = [Float](repeating: 0, count: n)
        for y in 0..<h { for x in 0..<w {
            let i = y * w + x
            let t = quad(x, y)
            var d: Float = 0
            for ch in 0..<3 {
                var v = 0.0; for r in 0..<6 { v += corr[ch][r] * t[r] }
                bg[i * 3 + ch] += Float(v)
                let e = Float(px[i * 4 + ch]) - bg[i * 3 + ch]
                d += e * e
            }
            diff[i] = d.squareRoot()
        } }

        // 3. Combine, using 3x3-averaged difference to suppress compression noise
        var alpha = [Float](repeating: 0, count: n)
        let core = erode(vision.map { $0 > 0.5 ? 1 : 0 }, w, h, 4)
        // Away from anything Vision sees, demand more contrast so soft haze isn't kept (screws easily pass)
        let near = erode(vision.map { $0 > 0.2 ? 0 : 1 }, w, h, 5).map { 1 - $0 }
        for y in 0..<h { for x in 0..<w {
            let i = y * w + x
            var s: Float = 0, c: Float = 0
            for yy in max(0, y - 1)...min(h - 1, y + 1) { for xx in max(0, x - 1)...min(w - 1, x + 1) { s += diff[yy * w + xx]; c += 1 } }
            let d = s / c
            alpha[i] = max(near[i] > 0.5 ? smooth(10, 21, d) : smooth(15, 27, d), core[i] * smooth(3, 8, d))
        } }

        // 4. Drop specks and fill small pinholes (connected components)
        func clean(_ isMember: (Float) -> Bool, minSize: Int, set: Float) {
            var seen = [Bool](repeating: false, count: n)
            for start in 0..<n where !seen[start] && isMember(alpha[start]) {
                var comp = [start]; seen[start] = true; var head = 0; var strong: Float = 0
                while head < comp.count {
                    let i = comp[head]; head += 1
                    strong = max(strong, diff[i])
                    let x = i % w, y = i / w
                    for j in [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]
                    where j >= 0 && !seen[j] && isMember(alpha[j]) { seen[j] = true; comp.append(j) }
                }
                // Holes that Vision confidently calls product (dim sides that match the backdrop) are filled too
                let solidHole = set == 1 && comp.count < 6000 && comp.filter { vision[$0] > 0.5 }.count * 10 > comp.count * 8
                if comp.count < minSize || solidHole || (set == 0 && strong < 24) { for i in comp { alpha[i] = set } }
            }
        }
        clean({ $0 > 0.02 }, minSize: 90, set: 0)
        clean({ $0 < 0.98 }, minSize: 250, set: 1)

        // 5. Tighten the rim by half a pixel and remove backdrop colour from edge pixels
        let rim = erode(alpha, w, h, 1)
        var out = [UInt8](repeating: 0, count: n * 4)
        for i in 0..<n {
            let a = (alpha[i] + rim[i]) * 0.5
            if a < 0.02 { continue }
            for ch in 0..<3 {
                let c = Float(px[i * 4 + ch])
                let f = a > 0.97 ? c : min(255, max(0, (c - (1 - a) * bg[i * 3 + ch]) / max(a, 0.25)))
                out[i * 4 + ch] = UInt8(f * a + 0.5)
            }
            out[i * 4 + 3] = UInt8(a * 255 + 0.5)
        }

        let name = url.deletingPathExtension().lastPathComponent + ".png"
        out.withUnsafeMutableBytes { buf in
            let ctx = CGContext(data: buf.baseAddress, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
                                space: space, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
            let dest = CGImageDestinationCreateWithURL(outDir.appendingPathComponent(name) as CFURL, UTType.png.identifier as CFString, 1, nil)!
            CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
            CGImageDestinationFinalize(dest)
        }
        print(name)
    }
}
