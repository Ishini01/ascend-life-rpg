import SwiftUI
import WidgetKit
struct Day: TimelineEntry { let date: Date }
struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Day { Day(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (Day) -> Void) { completion(Day(date: Date())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Day>) -> Void) {
        completion(Timeline(entries: [Day(date: Date())], policy: .after(Date().addingTimeInterval(3600))))
    }
}
struct TrailView: View {
    let entry: Day
    var content: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("✦ ASCEND").bold().foregroundStyle(.yellow)
            Text(entry.date, style: .date).font(.caption)
            Text("Start your walk →").foregroundStyle(.white)
        }.widgetURL(URL(string: "astertrail://open"))
    }
    @ViewBuilder var body: some View {
        if #available(iOS 17, *) { content.containerBackground(for: .widget) { Color.indigo } }
        else { content.padding().background(Color.indigo) }
    }
}
@main struct TrailWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "Trail", provider: Provider()) { entry in TrailView(entry: entry) }
            .configurationDisplayName("Ascend Trail").description("Open your trail companion.").supportedFamilies([.systemSmall,.systemMedium])
    }
}
