import Foundation
import PDFKit
let root=URL(fileURLWithPath:CommandLine.arguments[1])
let entries=try FileManager.default.contentsOfDirectory(atPath:root.path).filter{$0.hasSuffix(".native.pdf")}.sorted()
precondition(entries.count==15)
var failures=0
for file in entries {
 let ref=PDFDocument(url:root.deletingLastPathComponent().appendingPathComponent(file.replacingOccurrences(of:".native",with:"")))!
 let pdf=PDFDocument(url:root.appendingPathComponent(file))!
 var worst=0.0,missing=0
 let anchors=["Rechnung","Gesamtbetrag","IBAN","Strategieberatung","Leistungszeitraum","Steuerschuldnerschaft","USt-IdNr.","RE-001","Konzeptentwicklung","Projektbegleitung","Fällig am"]
 for token in anchors {
  let a=ref.findString(token), b=pdf.findString(token)
  missing += abs(a.count-b.count)
  for (x,y) in zip(a,b) {
   let p=x.pages[0],q=y.pages[0]
   if ref.index(for:p) != pdf.index(for:q){missing+=1}
   let r=x.bounds(for:p),s=y.bounds(for:q)
   worst=max(worst,abs(r.minX-s.minX),abs(r.midY-s.midY))
  }
 }
 // Column reading order may differ. Match each number exactly once at its page location.
 struct NumberBox {
    let value: String
    let x, y: CGFloat
 }
 func numbers(_ page:PDFPage) -> [NumberBox] {
    guard let text=page.string else { return [] }
    return text.matches(of: /[0-9]+(?:[.,][0-9]+)*/).map { m in
       let range=NSRange(m.range,in:text)
       let rect=page.selection(for:range)!.bounds(for:page)
       return NumberBox(value:String(m.output), x:rect.midX, y:rect.midY)
    }
 }
 var numericErrors=0
 var numericWorst: CGFloat = 0
 for i in 0..<min(ref.pageCount,pdf.pageCount) {
    var candidates=numbers(pdf.page(at:i)!)
    for a in numbers(ref.page(at:i)!) {
       func distance(_ b:NumberBox) -> CGFloat {max(abs(a.x-b.x),abs(a.y-b.y))}
       guard let index=candidates.indices.filter({candidates[$0].value==a.value}).min(by:{distance(candidates[$0])<distance(candidates[$1])}) else {
          numericErrors+=1
          continue
       }
       let delta=distance(candidates.remove(at:index))
       numericWorst=max(numericWorst,delta)
       if delta >= 5 { numericErrors+=1 }
    }
    numericErrors+=candidates.count
 }
 let ok=ref.pageCount==pdf.pageCount && missing==0 && worst<5 && numericErrors==0
 print(file,pdf.pageCount,missing,Double(Int(worst*100))/100,numericErrors,Double(Int(numericWorst*100))/100,ok)
 if !ok{failures+=1}
}
exit(failures==0 ? 0 : 1)
