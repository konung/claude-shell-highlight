# shell-highlight

**TLDR:** a Claude Code mod that draws the shell commands in your transcript as colored bash, in a clean block under the command's description. By default Claude folds them into a line like "Ran 1 shell command" and you never see the command.

Before:

![A transcript with the default "Ran 1 shell command" line](docs/images/before.png)

After:

![The same command as colored bash, with its description as the title and a rule on the left](docs/images/after.png)

While it waits for your approval, the colored command sits right above the permission dialog:

![The permission prompt with the colored command above it](docs/images/approval.png)

## Install

At the prompt of a terminal session:

```
/plugin install shell-highlight --marketplace konung/claude-shell-highlight
```

Answer `y` to add the marketplace, then pick a scope. The mod is active in that session straight away, and in every session you start after.

From a shell:

```
claude plugin install shell-highlight --marketplace konung/claude-shell-highlight
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `konung/claude-shell-highlight`, then Add plugin.

## What it does

- Unfolds the transcript's "Ran N shell commands" lines when every command in them is short (three lines and 200 characters at most), so each call gets its own row. A line holding a script stays folded until you open it.
- Draws each Bash call as a dim title (the call's description, else "Bash"), then the command as highlighted bash behind a rule on the left. A long command wraps under the rule instead of running into the next row. A call that is running or failed says so after the title.
- Indents the command with [`shfmt`](https://github.com/mvdan/sh) when it is installed (`brew install shfmt`). Without it, or on a command it cannot parse, the command shows as written. `shfmt` keeps your line breaks, and may respell a construct (backticks become `$( )`). Only the drawing changes, never what runs.
- Colors a heredoc body in its own language, told by the delimiter (`<<'RUBY'`), the file written to (`> app.rb`) or the program reading it (`python3 <<EOF`).
- Draws the command above the permission prompt too, exactly as written: colored, never reformatted.
- Leaves every other tool, and every message, as it was.

## Questions

**Does it work with fish or zsh?** Yes. The mod only draws the command text of Claude's Bash tool. It runs `shfmt` on that text and nothing else, and your interactive shell does not matter. A command written in fish syntax (`set -x`, `end`) is colored as bash, so a few words may look off.

**Why do the other calls in a group show up too?** The transcript folds reads, searches and shell commands into one line. The mod unfolds a group of short commands as a whole, and the other calls in it come out with it.

**The permission dialog still prints the command in plain text.** That dialog belongs to the engine and a mod can add to it but not change it. The colored row above it is the same command.

Tested with Claude Code 2.1.340 in a terminal on macOS.

## License

MIT, see [LICENSE](LICENSE).
