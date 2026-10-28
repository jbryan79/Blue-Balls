"""Build BLUE BALLS as a sideloadable Android APK: a WebView wrapper around index.html.

Usage:  python build-android.py
Output: dist/BlueBalls.apk   (send it to a phone, open it, allow installs from that source)

Needs a JDK 17+ (JAVA_HOME, or the one under C:\\Program Files\\Android\\openjdk) and an Android SDK
(ANDROID_HOME / ANDROID_SDK_ROOT / %LOCALAPPDATA%\\Android\\Sdk) holding one build-tools and one
platform, for example:  sdkmanager "build-tools;35.0.0" "platforms;android-35"
No Gradle and no Android Studio: this drives aapt2, javac, d8, zipalign and apksigner directly,
the same way pack.py produces the single-file build.

The APK is signed with android/keystore/blueballs.jks (created on first run, kept out of git).
Keep that file: a phone only updates an installed app when the new APK carries the same key.
"""
import os, re, shutil, subprocess, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ANDROID = ROOT / "android"
BUILD = ROOT / "build" / "android"
DIST = ROOT / "dist"
KEYSTORE = ANDROID / "keystore" / "blueballs.jks"
KEY_ALIAS = KEY_PASS = "blueballs"   # a self-signed sideload key; nothing secret about it
MIN_SDK, TARGET_SDK = 26, 35         # Android 8.0 and up


def version_sort(p: Path):
    return [int(x) if x.isdigit() else x for x in re.split(r"[.-]", p.name)]


def find_sdk() -> Path:
    for env in ("ANDROID_HOME", "ANDROID_SDK_ROOT"):
        if os.environ.get(env) and (Path(os.environ[env]) / "build-tools").is_dir():
            return Path(os.environ[env])
    local = Path(os.environ.get("LOCALAPPDATA", "")) / "Android" / "Sdk"
    if (local / "build-tools").is_dir():
        return local
    raise SystemExit("Android SDK not found: set ANDROID_HOME, or install build-tools + a platform under %LOCALAPPDATA%\\Android\\Sdk")


def find_jdk() -> Path:
    cands = []
    if os.environ.get("JAVA_HOME"):
        cands.append(Path(os.environ["JAVA_HOME"]))
    cands += sorted(Path(r"C:\Program Files\Android\openjdk").glob("jdk-*"), key=version_sort, reverse=True)
    for c in cands:
        if (c / "bin" / ("javac.exe" if os.name == "nt" else "javac")).exists():
            return c
    raise SystemExit("JDK not found: set JAVA_HOME to a JDK 17 or newer")


def run(*cmd):
    print("  $", " ".join(str(c) for c in cmd[:3]), "..." if len(cmd) > 3 else "")
    subprocess.run([str(c) for c in cmd], check=True)


def main():
    sdk, jdk = find_sdk(), find_jdk()
    build_tools = max((sdk / "build-tools").iterdir(), key=version_sort)
    platform = max((sdk / "platforms").iterdir(), key=version_sort)
    android_jar = platform / "android.jar"
    exe = ".exe" if os.name == "nt" else ""
    java, javac, keytool = (jdk / "bin" / (n + exe) for n in ("java", "javac", "keytool"))
    aapt2, zipalign = build_tools / ("aapt2" + exe), build_tools / ("zipalign" + exe)
    d8_jar, apksigner_jar = build_tools / "lib" / "d8.jar", build_tools / "lib" / "apksigner.jar"
    print(f"SDK {sdk}\n  build-tools {build_tools.name}, {platform.name}\nJDK {jdk}")

    # Version: the commit count makes every new build install over the previous one.
    try:
        code = int(subprocess.run(["git", "rev-list", "--count", "HEAD"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip())
    except Exception:
        code = 1
    name = f"1.{code}"

    if BUILD.exists():
        shutil.rmtree(BUILD)
    assets, gen, classes, dex = BUILD / "assets", BUILD / "gen", BUILD / "classes", BUILD / "dex"
    for d in (assets / "vendor", gen, classes, dex, DIST, KEYSTORE.parent):
        d.mkdir(parents=True, exist_ok=True)

    # 1. The game, unchanged: index.html next to vendor/three.min.js, exactly as on disk.
    shutil.copy2(ROOT / "index.html", assets / "index.html")
    for f in ("three.min.js", "THREE-LICENSE"):
        shutil.copy2(ROOT / "vendor" / f, assets / "vendor" / f)

    # 2. Resources + manifest + assets -> a resource-only APK, plus the generated R.java.
    run(aapt2, "compile", "--dir", ANDROID / "res", "-o", BUILD / "res.zip")
    base = BUILD / "base.apk"
    run(aapt2, "link", "-o", base, "--manifest", ANDROID / "AndroidManifest.xml", "-I", android_jar,
        "-A", assets, "--java", gen, "--min-sdk-version", MIN_SDK, "--target-sdk-version", TARGET_SDK,
        "--version-code", code, "--version-name", name, "--auto-add-overlay", BUILD / "res.zip")

    # 3. Java -> class files -> classes.dex.
    sources = [*gen.rglob("*.java"), *(ANDROID / "src").rglob("*.java")]
    run(javac, "--release", "17", "-encoding", "utf-8", "-Xlint:-options", "-cp", android_jar, "-d", classes, *sources)
    run(java, "-cp", d8_jar, "com.android.tools.r8.D8", "--release", "--min-api", MIN_SDK, "--lib", android_jar,
        "--output", dex, *classes.rglob("*.class"))

    # 4. Add the dex to the resource APK, align, sign.
    unsigned = BUILD / "unsigned.apk"
    shutil.copy2(base, unsigned)
    with zipfile.ZipFile(unsigned, "a", zipfile.ZIP_DEFLATED) as z:
        z.write(dex / "classes.dex", "classes.dex")
    aligned = BUILD / "aligned.apk"
    run(zipalign, "-f", "-p", "4", unsigned, aligned)
    if not KEYSTORE.exists():
        print("  creating signing key", KEYSTORE)
        run(keytool, "-genkeypair", "-keystore", KEYSTORE, "-storepass", KEY_PASS, "-keypass", KEY_PASS, "-alias", KEY_ALIAS,
            "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-dname", "CN=Blue Balls, O=jab")
    out = DIST / "BlueBalls.apk"
    run(java, "-jar", apksigner_jar, "sign", "--ks", KEYSTORE, "--ks-key-alias", KEY_ALIAS, "--ks-pass", "pass:" + KEY_PASS,
        "--key-pass", "pass:" + KEY_PASS, "--out", out, aligned)
    run(java, "-jar", apksigner_jar, "verify", "--print-certs", out)
    print(f"\n{out}  {out.stat().st_size/1024:.0f} KB  version {name} (code {code})")


if __name__ == "__main__":
    main()
