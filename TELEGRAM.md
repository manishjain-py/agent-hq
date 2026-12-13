# Telegram fallback

Use the project's approved sender first. If the project requires its own sender, follow that rule.
Use this fallback only when there is no local sender and the session is allowed to send that update.
A worker reports to its controller. Only the responsible session sends a message, once.
A push to Agent HQ never invokes this script.

## Project senders

Check the exact project sender before the network probe. For a Bash sender use
`bash "$AGENT_HQ/scripts/check-sender.sh" /path/to/the/approved/sender.sh`.
Append extra tools as arguments if needed. Set `AGENT_HQ` to a current trusted checkout.
This checks local dependencies, Bash syntax, line endings and temporary file creation.
It neither runs the sender nor reads the bot credential. For the Content Lab route follow
[section 7](AGENTS.md#7-telegram-and-unavailable-access) and then the lab's own check.

## Set up a trusted session

Use Node 20 or newer in a trusted Agent HQ checkout. No packages are needed.
With HTTPS_PROXY or ALL_PROXY set (including lowercase spellings), put a trusted curl on PATH.
The CLI then uses curl for the same proxy and NO_PROXY behaviour as the shell senders.
It never retries a failed proxy request on a direct connection. Otherwise it uses Node fetch. Supply three values through
the session's private environment or secret manager. Never print them, pass them as command arguments
or put them in Git, task prompts, diary entries or chat.

| Variable | Private value |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | The approved bot's token |
| `TELEGRAM_ROUTINE_CHAT` | Numeric ID of the chat for progress updates |
| `TELEGRAM_ATTENTION_CHAT` | Numeric ID of the chat for items requiring Manish's attention |

Use two different IDs, including any leading minus sign. Check the intended audience and which ID
belongs to which route against the trusted configuration. The helper cannot detect two valid IDs
swapped by mistake. It does not discover chats, read messages, manage a webhook or change permissions.
Do not enable credentials in untrusted checkouts or turn on HTTP request tracing.

## Check access without sending a message

```sh
node scripts/telegram.mjs check
```

This contacts Telegram. It checks the bot identity and both chat IDs. For groups and channels it also
checks the bot's membership and posting rights. For a direct chat, it can only check that the chat is
visible. A successful check cannot guarantee delivery. No test message is sent.

## Send an approved update

Pick one command. Each reads a single plain-text message from standard input, checks the selected
destination and attempts one real send. Only use a reviewed, brief summary. Omit personal data,
credentials, links and private details. The helper blocks some obvious links and tokens but cannot
judge confidentiality.

```sh
node scripts/telegram.mjs routine < "$APPROVED_MESSAGE_FILE"
```

```sh
node scripts/telegram.mjs attention < "$APPROVED_MESSAGE_FILE"
```

Here `APPROVED_MESSAGE_FILE` points to a private file outside Git containing only the approved text.
Another process can pipe the same text directly. Use up to 4,096 characters. The receipt confirms
Telegram returned the expected chat and a positive message ID. It cannot confirm anyone read it.

If a command fails, report that the update is unconfirmed in the originating session. Keep the HQ
record current. Never substitute the other chat. A timeout after sending may mean the message arrived.
Check the chosen chat before any retry. The helper never automatically retries or queues messages.

Run the offline tests with `node --test tests/telegram.test.mjs`. They use simulated responses only.
