const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

/** The app shows no GIF, and Android decodes static WebP without Fresco's native decoder. */
const UNUSED_DECODERS = ['expo.gif.enabled', 'expo.webp.enabled'];

/** Cuts release size in the two places expo-build-properties has no option for. */
module.exports = function withLeanRelease(config) {
  const withoutDecoders = withGradleProperties(config, (mod) => {
    for (const key of UNUSED_DECODERS) {
      const property = mod.modResults.find((item) => item.type === 'property' && item.key === key);
      if (!property) {
        throw new Error(`withLeanRelease: did not find ${key} in android/gradle.properties`);
      }
      property.value = 'false';
    }
    return mod;
  });

  return withAppBuildGradle(withoutDecoders, (mod) => {
    // The template's proguard-android.txt carries -dontoptimize, so R8 would only shrink.
    const next = mod.modResults.contents.replace(
      /getDefaultProguardFile\((['"])proguard-android(?:-optimize)?\.txt\1\)/,
      'getDefaultProguardFile("proguard-android-optimize.txt")'
    );
    if (!next.includes('proguard-android-optimize.txt')) {
      throw new Error('withLeanRelease: did not find getDefaultProguardFile(...) in android/app/build.gradle');
    }
    mod.modResults.contents = next;
    return mod;
  });
};
