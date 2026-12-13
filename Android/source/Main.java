package life.aster.ascend;
import android.app.*;
import android.content.*;
import android.hardware.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.util.*;
public class Main extends Activity implements SensorEventListener {
 LinearLayout stack; TextView count; SensorManager sensors; Button reminder;
 public static String day(){return new java.text.SimpleDateFormat("yyyyMMdd",Locale.US).format(new Date());}
 static SharedPreferences data(Context c){return c.getSharedPreferences("walk",0);}
 static int steps(Context c){return data(c).getInt(day(),0);}
 public static PendingIntent launch(Context c){return PendingIntent.getActivity(c,0,new Intent(c,Main.class),PendingIntent.FLAG_IMMUTABLE);}
 void label(String text,int size){TextView v=new TextView(this);v.setText(text);v.setTextSize(size);v.setTextColor(0xffffd89a);v.setPadding(0,25,0,25);stack.addView(v);}
 Button action(String name,final int code){Button b=new Button(this);b.setText(name);b.setOnClickListener(new View.OnClickListener(){public void onClick(View v){act(code);}});stack.addView(b);return b;}
 public void onCreate(Bundle b){
 super.onCreate(b);ScrollView root=new ScrollView(this);root.setBackgroundColor(0xff130f22);stack=new LinearLayout(this);stack.setOrientation(1);stack.setPadding(48,130,48,110);root.addView(stack);setContentView(root);
 label("✦  A S C E N D",29);label("Your day in Aster",20);
 action("Play ASCEND",3);action("Dragon Sanctuary",5);action("Open the world map",6);action("My habits",7);action("Plan my calendar",8);
 action("Start focus timer",10);label("Walk tracker",20);
 count=new TextView(this);count.setTextSize(32);stack.addView(count);
 label("Steps detected since your first reading today. Open before walking and return afterwards. Availability depends on the phone sensor.",15);
 action("Enable step tracking",1);action("Review steps in ASCEND",2);action("Disable step tracking",9);
 reminder=action("Reminder",4);sensors=(SensorManager)getSystemService(SENSOR_SERVICE);refresh();
 }
 void refresh(){count.setText(steps(this)+" steps");reminder.setText(data(this).getBoolean("alert",false)?"Cancel reminder":"Remind me in 25 minutes");Widget.refresh(this);}
 void track(){Sensor s=sensors.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);if(s==null||!sensors.registerListener(this,s,SensorManager.SENSOR_DELAY_NORMAL))count.setText("Sensor unavailable");}
 public void onResume(){super.onResume();refresh();if(data(this).getBoolean("track",false)&&(Build.VERSION.SDK_INT<29||checkSelfPermission("android.permission.ACTIVITY_RECOGNITION")==0))track();}
 public void onPause(){sensors.unregisterListener(this);super.onPause();}
 void act(int i){
 if(i==9){sensors.unregisterListener(this);data(this).edit().remove("last").putBoolean("track",false).apply();count.setText("Tracking off");return;}
 if(i==1){if(Build.VERSION.SDK_INT>=29&&checkSelfPermission("android.permission.ACTIVITY_RECOGNITION")!=0){requestPermissions(new String[]{"android.permission.ACTIVITY_RECOGNITION"},1);return;}data(this).edit().putBoolean("track",true).apply();track();return;}
 if(i==4){
 if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0){requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},4);return;}
 AlarmManager a=(AlarmManager)getSystemService(ALARM_SERVICE);PendingIntent p=PendingIntent.getBroadcast(this,1,new Intent(this,Reminder.class),PendingIntent.FLAG_IMMUTABLE);
 boolean enable=!data(this).getBoolean("alert",false);if(enable)a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,System.currentTimeMillis()+1500000,p);else a.cancel(p);
 data(this).edit().putBoolean("alert",enable).apply();refresh();return;}
 String fragment=i==2?"#steps="+steps(this):i==5?"#plan":i==6?"#world":i==7?"#habits":i==8?"#calendar":i==10?"#focus":"";
 Intent tab=new Intent(Intent.ACTION_VIEW,Uri.parse("https://ascend-aster.wavymallard32.chatgpt.site/"+fragment));
 Bundle options=new Bundle();options.putBinder("android.support.customtabs.extra.SESSION",null);tab.putExtras(options);tab.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR",0xff231936);
 try{startActivity(tab);}catch(ActivityNotFoundException error){Toast.makeText(this,"Install a browser to open ASCEND.",Toast.LENGTH_LONG).show();}
 }
 public void onRequestPermissionsResult(int i,String[] p,int[] r){if(r.length>0&&r[0]==0)act(i);}
 public void onAccuracyChanged(Sensor s,int a){}
 public void onSensorChanged(SensorEvent e){int n=(int)e.values[0];SharedPreferences d=data(this);int old=d.getInt("last",n);int delta=day().equals(d.getString("when",""))&&n>=old?n-old:0;
 d.edit().putString("when",day()).putInt("last",n).putInt(day(),steps(this)+delta).apply();refresh();}
}
