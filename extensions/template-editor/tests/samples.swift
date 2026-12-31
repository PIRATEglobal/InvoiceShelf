import Foundation
import AppKit
import PDFKit

let root = URL(fileURLWithPath: CommandLine.arguments[1])
var failures = 0
for layout in ["Pur","Klar","Edition"] {
    for scenario in ["standard","reverse","100"] {
        let name = "sample-\(layout)-\(scenario)"
        guard let pdf = PDFDocument(url:root.appendingPathComponent(name+".pdf")) else { exit(2) }
        let text = pdf.string ?? ""
        func check(_ ok: Bool, _ why: String) {
            if !ok { print(name, why); failures += 1 }
        }
        check(!text.contains("DE00HIDDEN"),"restricted bank information")
        check(text.contains("nicht verfügbar"),"missing account marker")
        check(text.contains("Teststudio GmbH"),"sender")
        check(text.contains("MUSTER"),"sample label")
        check(text.contains("Gesamtbetrag"),"total")
        check(text.contains("Vielen Dank"),"closing")
        check(text.contains("Steuerschuldnerschaft") == (scenario=="reverse"),"tax mode")
        check(text.contains(scenario=="reverse" ? "2.400,00" : scenario=="100" ? "142.800,00" : "2.856,00"),"amount")
        let labels = ["Strategieberatung","Konzeptentwicklung","Projektbegleitung"]
        for (index,label) in labels.enumerated() {
            let count = scenario=="100" ? (index==0 ? 34:33) : (index==2 ? 0:1)
            check(pdf.findString(label).count==count,"row count "+label)
        }
        for i in [0,pdf.pageCount-1] {
            let thumb = pdf.page(at:i)!.thumbnail(of:NSSize(width:445,height:630),for:.mediaBox)
            let bitmap = NSBitmapImageRep(data:thumb.tiffRepresentation!)!
            try bitmap.representation(using:.png,properties:[:])!.write(to:root.appendingPathComponent(name+(i==0 ? "-first":"-last")+".png"))
        }
        print(name,pdf.pageCount)
    }
}
exit(failures == 0 ? 0:1)
