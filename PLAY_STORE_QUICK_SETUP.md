# Quick Play Store Setup for Philo Space

## Essential Steps After Developer Account

### 1. Generate Release Key (Do this first!)
```bash
# Run on your local machine (save the keystore file securely!)
keytool -genkey -v -keystore philo-space-release.keystore -alias philo-space -keyalg RSA -keysize 2048 -validity 10000
```

### 2. Prepare for Production Build
```bash
# Clone this repo to your local machine
git clone [your-repo-url]
cd philo-space

# Install dependencies
npm install

# Build the web app
npm run build

# Sync with Android
npx cap sync android
```

### 3. Configure Signing
Add to `android/app/build.gradle` (before `android {`):
```gradle
android {
    signingConfigs {
        release {
            storeFile file('../../philo-space-release.keystore')
            storePassword 'YOUR_KEYSTORE_PASSWORD'
            keyAlias 'philo-space'
            keyPassword 'YOUR_KEY_PASSWORD'
        }
    }
    // ... rest of config
    buildTypes {
        release {
            signingConfig signingConfigs.release
            // ... rest stays the same
        }
    }
}
```

### 4. Build Release Bundle
```bash
cd android
./gradlew bundleRelease
```

### 5. Upload to Play Console
- File location: `android/app/build/outputs/bundle/release/app-release.aab`
- Upload this AAB file to Google Play Console

### 6. Store Listing Info
- **App Name**: Philo Space
- **Category**: Education
- **Description**: "Explore philosophy through AI dialogues with history's greatest thinkers"
- **Target Age**: 13+ (Teen content)
- **Content Rating**: Everyone

### 7. Required Assets
Create these images:
- App icon: 512x512 PNG
- Feature graphic: 1024x500 PNG  
- Screenshots: At least 2 phone screenshots (minimum 320px on shortest side)

### 8. Privacy Policy
You'll need a privacy policy URL. Create a simple one covering:
- Data collection (localStorage only)
- No personal data sharing
- No advertising

### Quick Commands Reference:
```bash
# Full build and deploy process
npm run build && npx cap sync android && cd android && ./gradlew bundleRelease

# Test build locally first
cd android && ./gradlew assembleDebug
```

The AAB file generated is what you upload to Play Store. The entire process from build to store upload typically takes 2-3 hours for first-time setup.