package life.aster.ascend;
import android.appwidget.*;import android.content.*;import android.widget.*;
public class Widget extends AppWidgetProvider {
 public void onUpdate(Context c,AppWidgetManager m,int[] ids){refresh(c);}
 static void refresh(Context c){RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.card);v.setTextViewText(R.id.steps,"✦ ASCEND\n"+Main.steps(c)+" steps today");v.setOnClickPendingIntent(R.id.steps,Main.launch(c));AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c,Widget.class),v);}
}
