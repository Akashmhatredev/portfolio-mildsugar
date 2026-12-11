import Foundation
import Vision
import CoreImage

// Usage: matte <input image> <output mask png>
// Writes the subject (foreground) matte of the image as an 8-bit grayscale PNG at full resolution.
let args = CommandLine.arguments
let input = URL(fileURLWithPath: args[1])
let output = URL(fileURLWithPath: args[2])
guard let ci = CIImage(contentsOf: input) else { fatalError("cannot read image") }
let handler = VNImageRequestHandler(ciImage: ci, options: [:])
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let obs = request.results?.first else { fatalError("no foreground subject found") }
print("instances:", obs.allInstances.count)
let buffer = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
let mask = CIImage(cvPixelBuffer: buffer)
print("mask extent:", mask.extent)
let ctx = CIContext()
try ctx.writePNGRepresentation(of: mask, to: output, format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
print("wrote", output.path)
