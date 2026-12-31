---
title: "Python troubleshooting"
tags: [python]
---

Common problems when setting up or running the Python exercises in a course, and what to try. Find the message you see. Ask a parent before installing anything or changing network settings.

**Read the last lines of the error first.** They usually name the problem.

## Which setup does your course use?

Check your course's setup page. Some courses use Python from [python.org](https://www.python.org/downloads/) and run scripts with `python3` (Mac), `py -3` or `python` (Windows). Others use [uv](https://docs.astral.sh/uv/) and run scripts with `uv run python`. Do not mix the two in one course.

## Python is not found

Close every terminal window, open a new one and check the version:

```bash
python3 --version
```

On Windows, try `py -3 --version`. If neither works, install Python from python.org with a parent.

## Installing uv

Follow your course's setup page, or the official [uv installation guide](https://docs.astral.sh/uv/getting-started/installation/).

If the install command itself fails, check that you are using the right one: the Windows command goes in **PowerShell**, the macOS command goes in **Terminal**.

## "uv: command not found" or "uv is not recognized"

The terminal does not know where uv was installed. This list of folders it searches is called the **PATH**.

1. Close every terminal window and open a new one.
2. Check where uv is. On macOS:

   ```bash
   command -v uv
   ls ~/.local/bin
   ```

   On Windows:

   ```powershell
   where.exe uv
   dir $HOME\.local\bin
   ```

3. On macOS, if `uv` is listed in `~/.local/bin` but the command is still not found, add that folder for this window:

   ```bash
   export PATH="$HOME/.local/bin:$PATH"
   ```

4. If it is not there at all, run the installer again and read what it prints.

## Windows says Python was not found, or opens the Microsoft Store

In a course that uses uv, run `uv run python` in place of `python`. Otherwise try `py -3`. If you installed Python yourself, open **Manage app execution aliases** from the Start menu and check the Python entries. See [Using Python on Windows](https://docs.python.org/3/using/windows.html).

## "Could not resolve host" or "failed to lookup address information"

This is a **DNS** failure: your computer could not turn a website's name into its address. It can happen for one download site while the rest of the internet works.

Check the sites that packages and Python come from:

```bash
nslookup pypi.org
nslookup files.pythonhosted.org
nslookup github.com
```

If one of them fails:

1. Try a different network, such as a phone hotspot, and run the command again.
2. If that works, the problem is on your usual network. Restart the router, and ask a parent to check for a VPN, content filter or custom DNS setting.

## Downloads time out

A slow connection can stop a large package partway. Wait longer than the usual 30 seconds. On macOS:

```bash
UV_HTTP_TIMEOUT=120 uv sync
```

On Windows:

```powershell
$env:UV_HTTP_TIMEOUT = "120"
uv sync
```

## Certificate errors

A message about a **certificate** means the secure connection could not be checked. Make sure the computer's date and time are right, then try another network. Some school, work and antivirus setups inspect traffic and need their own certificate: see [uv and TLS certificates](https://docs.astral.sh/uv/concepts/authentication/certificates/). Do not turn certificate checking off.

If you installed Python from python.org on a Mac and your own script reports the error, run **Install Certificates** from the Python folder in Applications. See [Using Python on macOS](https://docs.python.org/3/using/mac.html).

## "No module named ..."

Python cannot find a package.

If your course does not use uv, install the package for the same Python that runs your script, for example `python3 -m pip install numpy` (on Windows, `py -3 -m pip install numpy`).

If it does use uv:

1. Make sure you are in the course's `python` folder.
2. Run `uv sync`.
3. Run scripts with `uv run python`, not plain `python`.
4. If the missing name is the course's own helper package (such as `physicsdata` or `biologydata`), set the path again. It is forgotten when you close the terminal.

   macOS:

   ```bash
   export PYTHONPATH=src
   ```

   Windows:

   ```powershell
   $env:PYTHONPATH = "src"
   ```

## "No such file or directory" or "can't open file"

You are probably in the wrong folder. `pwd` shows where you are and `ls` lists what is there, on both Windows PowerShell and macOS. Use `cd` to move into the folder that holds the script.

## "externally-managed-environment"

You tried to `pip install` into a Python that your computer manages. Do not force it. Use `uv sync` in a course that uses uv, or make a [virtual environment](https://docs.python.org/3/tutorial/venv.html).

## SyntaxError or IndentationError

Python could not read the script. Look at the line number it gives, and the line just above it, for a missing quote, bracket or colon, or uneven spaces. See [Errors and exceptions](https://docs.python.org/3/tutorial/errors.html).

## Official help

- [Python FAQ](https://docs.python.org/3/faq/index.html)
- [Python on Windows FAQ](https://docs.python.org/3/faq/windows.html)
- [The Python tutorial](https://docs.python.org/3/tutorial/)
- [uv troubleshooting](https://docs.astral.sh/uv/reference/troubleshooting/)

## Other good places

- [Python Help on Discussions on Python.org](https://discuss.python.org/c/users/7)
- [Real Python](https://realpython.com/), tutorials (some need a paid membership)
- [Stack Overflow: how to make a minimal example](https://stackoverflow.com/help/minimal-reproducible-example)

## Asking for help

Include your operating system, the exact command you typed, and the whole error message copied as text. Take out your name, passwords and anything private before posting publicly. Students should post on public sites only with a parent.
