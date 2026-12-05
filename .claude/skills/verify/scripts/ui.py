#!/usr/bin/env python3
"""Drive Lista do Churras on the attached Android device through adb.

Nodes are matched by their visible text or accessibility label (content-desc),
exactly, or by substring when the label starts with "~".
"""
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

PKG = "com.listadochurras.app"
BOUNDS = re.compile(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]")


def adb(*args, binary=False):
    out = subprocess.run(["adb", *args], capture_output=True, check=True)
    return out.stdout if binary else out.stdout.decode()


def nodes():
    adb("shell", "uiautomator", "dump", "/sdcard/verify-ui.xml")
    root = ET.fromstring(adb("exec-out", "cat", "/sdcard/verify-ui.xml"))
    found = []
    for n in root.iter("node"):
        text, desc = n.get("text", ""), n.get("content-desc", "")
        m = BOUNDS.match(n.get("bounds", ""))
        if not (text or desc) or not m:
            continue
        x1, y1, x2, y2 = map(int, m.groups())
        found.append({
            "text": text, "desc": desc, "pkg": n.get("package", ""),
            "checked": n.get("checked") == "true", "enabled": n.get("enabled") == "true",
            "center": ((x1 + x2) // 2, (y1 + y2) // 2), "bounds": (x1, y1, x2, y2),
        })
    return found


def matches(node, label):
    if label.startswith("~"):
        needle = label[1:].lower()
        return needle in node["text"].lower() or needle in node["desc"].lower()
    return label in (node["text"], node["desc"])


def find(label, nth=1):
    hits = [n for n in nodes() if matches(n, label)]
    return hits[nth - 1] if len(hits) >= nth else None


def evidence_dir():
    d = os.environ.get("VERIFY_OUT") or os.path.join(
        subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip(),
        ".tmp", "verify", time.strftime("%Y%m%d-%H%M%S"))
    os.makedirs(d, exist_ok=True)
    return d


def swipe_up():
    adb("shell", "input", "swipe", "700", "2200", "700", "900", "400")
    time.sleep(0.8)


def cmd_dump(_):
    for i, n in enumerate(nodes()):
        flags = ("checked " if n["checked"] else "") + ("" if n["enabled"] else "disabled")
        print(f"{i:3} {n['text']!r:40} desc={n['desc']!r:45} {flags} {n['bounds']}")


def cmd_has(args):
    sys.exit(0 if find(args[0]) else 1)


def cmd_tap(args):
    label, nth = args[0], int(args[1]) if len(args) > 1 else 1
    n = find(label, nth)
    if not n:
        sys.exit(f"no node matching {label!r} (#{nth}); run `ui.py dump` to see the screen")
    adb("shell", "input", "tap", *map(str, n["center"]))
    print(f"tapped {label!r} at {n['center']}")


def cmd_scrollto(args):
    for _ in range(12):
        if find(args[0]):
            print(f"visible: {args[0]!r}")
            return
        swipe_up()
    sys.exit(f"{args[0]!r} not found after scrolling")


def cmd_wait(args):
    label, timeout = args[0], float(args[1]) if len(args) > 1 else 30
    end = time.time() + timeout
    while time.time() < end:
        if find(label):
            print(f"visible: {label!r}")
            return
        time.sleep(1)
    sys.exit(f"{label!r} did not appear within {timeout:.0f}s")


def cmd_type(args):
    adb("shell", "input", "text", args[0].replace(" ", "%s"))


def cmd_clear(_):
    adb("shell", "input", "keycombination", "113", "29")
    adb("shell", "input", "keyevent", "KEYCODE_DEL")


def cmd_shot(args):
    d = evidence_dir()
    base = os.path.join(d, args[0])
    with open(base + ".png", "wb") as f:
        f.write(adb("exec-out", "screencap", "-p", binary=True))
    with open(base + ".ui.txt", "w") as f:
        for n in nodes():
            f.write(f"{n['text']!r}\tdesc={n['desc']!r}\tchecked={n['checked']}\n")
    print(base + ".png")


def cmd_saved(_):
    print(adb("exec-out", "run-as", PKG, "cat", "files/saved_churrascos.json") or "(no saved_churrascos.json)")


COMMANDS = {
    "dump": cmd_dump, "has": cmd_has, "tap": cmd_tap, "scrollto": cmd_scrollto,
    "wait": cmd_wait, "type": cmd_type, "clear": cmd_clear, "shot": cmd_shot, "saved": cmd_saved,
}

if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in COMMANDS:
        sys.exit("usage: ui.py dump | has <label> | tap <label> [nth] | scrollto <label> | "
                 "wait <label> [secs] | clear | type <text> | shot <name> | saved")
    COMMANDS[sys.argv[1]](sys.argv[2:])
