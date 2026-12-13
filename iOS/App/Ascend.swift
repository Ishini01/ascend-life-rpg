import SwiftUI
import CoreMotion
import UserNotifications

@main struct AscendApp: App {
    var body: some Scene { WindowGroup { Trail() } }
}
struct Trail: View {
    @State private var pedometer = CMPedometer()
    @State private var steps: Int?
    @State private var message = ""
    let site = "https://ascend-aster.wavymallard32.chatgpt.site/"
    var body: some View {
        ZStack {
            LinearGradient(colors: [Color.indigo, Color.black], startPoint: .top, endPoint: .bottom).ignoresSafeArea()
            ScrollView {
                VStack(spacing: 24) {
                    Image(systemName: "mountain.2.fill").font(.largeTitle)
                    Text("A S C E N D").font(.largeTitle).foregroundStyle(.yellow)
                    Text("Your day in Aster").font(.headline)
                    Link("Play ASCEND", destination: URL(string: site)!)
                    Link("Dragon Sanctuary", destination: URL(string: site + "#plan")!)
                    Link("World map", destination: URL(string: site + "#world")!)
                    Link("My habits", destination: URL(string: site + "#habits")!)
                    Link("Calendar", destination: URL(string: site + "#calendar")!)
                    Link("Focus timer", destination: URL(string: site + "#focus")!)
                    Text("Walk tracker").font(.headline)
                    if let steps {
                        Text("\(steps) steps today").font(.title)
                        Link("Review steps in ASCEND", destination: URL(string: site + "#steps=\(steps)")!)
                    }
                    Button("Read today’s steps", action: readSteps)
                    
                    Button("Remind me in 25 minutes") { Task { await remind() } }
                    Button("Cancel reminder") {
                        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["focus"])
                        message = "Reminder cancelled"
                    }
                    Text(message)
                    Text("Your step count stays on this device until you choose to review it and save it in your account.").font(.footnote)
                }.padding(32).buttonStyle(.borderedProminent).tint(.purple)
            }
        }.preferredColorScheme(.dark)
    }
    func readSteps() {
        guard CMPedometer.isStepCountingAvailable() else { message = "Step counting unavailable"; return }
        let now = Date()
        pedometer.queryPedometerData(from: Calendar.current.startOfDay(for: now), to: now) { data, _ in
            DispatchQueue.main.async {
                steps = data?.numberOfSteps.intValue
                message = data == nil ? "Check motion permission in Settings." : ""
            }
        }
    }
    @MainActor func remind() async {
        let center = UNUserNotificationCenter.current()
        do {
            guard try await center.requestAuthorization(options: [.alert,.sound]) else { message = "Notifications disabled"; return }
            let content = UNMutableNotificationContent()
            content.title = "Ascend"
            content.body = "Time to check your focus session."
            content.sound = .default
            try await center.add(UNNotificationRequest(identifier: "focus", content: content, trigger: UNTimeIntervalNotificationTrigger(timeInterval: 1500, repeats: false)))
            message = "Reminder scheduled"
        } catch { message = error.localizedDescription }
    }
}
