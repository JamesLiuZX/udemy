#!/usr/bin/env python3
"""Record a real terminal program, so that a film can replay it at any speed and size. Nothing is typed by us afterwards.

    python3 studio/tools/terminal.py <out.cast> [--cols 64 --rows 14 --secs 20] [--home /tmp/film] [--keys "1:hello 1.6:enter 7:ctrl-c"] -- command args
    node studio/tools/snap.mjs <out.cast> <out.json>          one picture of the screen per event, for screens.terminal() in kit/screen.js

The file is an ordinary asciicast (version 2): a list of (time, text). If a person types, use asciinema instead and convert its file in the same way:
    asciinema rec --output-format asciicast-v2 --window-size 64x14 session.cast
The program runs with an empty home folder and a clean environment, so that no name, path or key of ours can appear. 64 columns by 14 lines fill
the frame with 40 px text. Read the cast before you use it: it holds everything that was on the screen.
"""
import argparse, codecs, fcntl, json, os, pty, select, signal, struct, tempfile, termios, time

KEYS = {"up": "\x1b[A", "down": "\x1b[B", "right": "\x1b[C", "left": "\x1b[D", "enter": "\r", "esc": "\x1b", "tab": "\t", "space": " ", "ctrl-c": "\x03", "ctrl-d": "\x04"}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("--cols", type=int, default=64); ap.add_argument("--rows", type=int, default=14)
    ap.add_argument("--secs", type=float, default=20); ap.add_argument("--home"); ap.add_argument("--cwd"); ap.add_argument("--keys", default="", help="time:key, separated by blanks. A key is a name above or plain text without blanks")
    ap.add_argument("command", nargs="+"); a = ap.parse_args(); home = a.home or tempfile.mkdtemp(prefix="film-")
    keys = [(float(t), KEYS.get(k, k)) for t, k in (q.split(":", 1) for q in a.keys.split())]; pid, fd = pty.fork()
    if pid == 0:
        env = {"PATH": os.environ["PATH"], "HOME": home, "TERM": "xterm-256color", "COLORTERM": "truecolor", "LANG": "C.UTF-8", "COLUMNS": str(a.cols), "LINES": str(a.rows), "PS1": "$ "}
        env.update({k: v for k, v in os.environ.items() if k in ("HTTPS_PROXY", "SSL_CERT_FILE", "NODE_EXTRA_CA_CERTS")}); os.chdir(a.cwd or home); os.execvpe(a.command[0], a.command, env)
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", a.rows, a.cols, 0, 0)); text = codecs.getincrementaldecoder("utf8")("replace"); t0 = time.time(); ev = []; now = lambda: time.time() - t0
    while now() < a.secs:
        if keys and now() > keys[0][0]: os.write(fd, keys.pop(0)[1].encode())
        try:
            if select.select([fd], [], [], 0.02)[0]: ev.append([round(now(), 3), "o", text.decode(os.read(fd, 65536))])
        except OSError: break                                              # the program has ended
    for sig in (signal.SIGTERM, signal.SIGKILL):
        try: os.kill(pid, sig); time.sleep(0.2); os.waitpid(pid, os.WNOHANG)
        except (ProcessLookupError, ChildProcessError): break
    with open(a.out, "w") as f:
        for line in [{"version": 2, "width": a.cols, "height": a.rows, "command": " ".join(a.command)}, *ev]: f.write(json.dumps(line) + "\n")
    print(len(ev), "events,", ev[-1][0] if ev else 0, "s ->", a.out)


if __name__ == "__main__": main()
