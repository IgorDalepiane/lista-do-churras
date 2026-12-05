package expo.modules.systemtheme

import android.content.res.Configuration
import android.content.res.Resources
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SystemThemeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SystemTheme")

    // userInterfaceStyle 'light' pins AppCompat to MODE_NIGHT_NO, which rewrites the app's own configuration to day.
    // The system splash is drawn from the device setting, which only the system resources still carry.
    Constant("systemIsDark") {
      (Resources.getSystem().configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
    }
  }
}
