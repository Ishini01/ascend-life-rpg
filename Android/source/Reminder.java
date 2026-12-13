package life.aster.ascend;
import android.app.*;import android.content.*;
public class Reminder extends BroadcastReceiver {
 public void onReceive(Context c,Intent i){Main.data(c).edit().putBoolean("alert",false).apply();NotificationManager n=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);n.createNotificationChannel(new NotificationChannel("focus","Focus",3));n.notify(11,new Notification.Builder(c,"focus").setSmallIcon(R.drawable.icon).setContentTitle("Ascend").setContentText("Time to check your focus session.").setContentIntent(Main.launch(c)).setAutoCancel(true).build());}
}
