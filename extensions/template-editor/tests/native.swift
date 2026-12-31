import Foundation
import PDFKit
import AppKit

let root = URL(fileURLWithPath: CommandLine.arguments[1])
let published = CommandLine.arguments.count > 2 && CommandLine.arguments[2] == "published"
guard let pdf = PDFDocument(url:root.appendingPathComponent(published ? "published.pdf" : "native-browserless.pdf")), pdf.pageCount > 1 else {exit(1)}
if published {
    for index in 0..<pdf.pageCount {
        let text = pdf.page(at:index)!.string ?? ""
        guard text.contains("€"), !text.contains("DH "), text.contains("DE02120300000000202051") else {
            print("Wrong invoice currency or missing bank details", index)
            exit(1)
        }
    }
}
var previous = 0
for i in 1...100 {
    let token = String(format: "Zeile-%03d",i)
    let matches = pdf.findString(token)
    guard matches.count == 1, let page = matches.first?.pages.first, pdf.index(for: page) >= previous,
          page.bounds(for: .mediaBox).contains(matches[0].bounds(for: page)) else {
        print("Invalid line", token, matches.count)
        exit(1)
    }
    previous = pdf.index(for: page)
}
for token in published ? ["Muster GmbH", "Hauptstrasse 5"] : ["Fixture GmbH","Fällig am","private-thanks"] {
    guard pdf.findString(token).count == 1 else {print("Missing or repeated",token); exit(1)}
}
for n in [0,pdf.pageCount-1] {
    let thumb = pdf.page(at:n)!.thumbnail(of:NSSize(width:440,height:620),for:.mediaBox)
    let bitmap = NSBitmapImageRep(data:thumb.tiffRepresentation!)!
    try bitmap.representation(using:.png,properties:[:])!.write(to:root.appendingPathComponent("\(published ? "published" : "proof")-\(n).png"))
}
print("Verified 100 unique lines on",pdf.pageCount,"pages")
