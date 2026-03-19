# Demo Runbook — Trust But Verify
## BrowserStack Meetup Atlanta, March 19th

This is your pre-talk checklist and fallback plan.
Go through every item before you leave for the venue.

---

## 30 Minutes Before — Checklist

### Claude Code Setup
- [ ] `claude --version` returns 2.1.32 or higher
- [ ] `claude` opens without errors in the project folder
- [ ] Claude reads CLAUDE.md on startup (you'll see no errors in the session)

### Pipeline Test Run
Run this once before the talk and confirm all 4 stages complete:
```
/guardrail "Write a rate limiter."
```
Expected: linter scores low, refiner rewrites, code generates with docblock, tests appear.

### Agent Teams Setup
- [ ] `export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is set
- [ ] Run a quick test: ask Claude to spawn a teammate and confirm it works
- [ ] Know your Claude Code version — mention it on stage so the audience knows the requirement

### Files
- [ ] GitHub repo is public and the URL is copied to your clipboard
- [ ] README renders correctly on GitHub (check in browser)
- [ ] The URL is short enough to say out loud or paste into the chat

### Display
- [ ] Font size in terminal is readable from the back of the room (18pt minimum)
- [ ] Browser tabs are closed except the ones you need
- [ ] Notifications are off (Do Not Disturb on)

---

## Fallback Plan — If Agent Teams Fails on Stage

Agent Teams is experimental. Have a plan.

**Scenario: The feature flag isn't working**

Say this: "Agent Teams requires the experimental flag enabled — if you hit this,
the fix is one environment variable. I'll drop it in the GitHub README."

Then pivot to showing the sub-agent pipeline only. The 4-stage pipeline is
the core demo. Agent Teams is the bonus. The talk still lands without it.

**Scenario: Claude Code isn't responding**

Fall back to the Python script (`guardrail_agent.py`) which calls the API
directly and doesn't need Claude Code at all. It produces the same output.

```bash
export ANTHROPIC_API_KEY=your_key
python3 guardrail_agent.py
```

Keep this script on your machine as a backup.

**Scenario: No internet on stage**

If you lose connectivity entirely, walk through the Gamma slides and narrate
what each agent would produce. Show the pre-generated output files if you
have them saved locally. The concepts carry the talk — the demo is a bonus.

---

## The Demo Script (What to Say)

**Opening the pipeline:**
"I'm going to type the worst possible prompt you'd give an AI.
Watch what happens."

Type: `/guardrail "Write a rate limiter."`

Let it run. Don't narrate while it works — let the audience watch.

**After the linter scores:**
"See that score? That's the bug. Not in the code. In the instructions."

**After the refiner:**
"Same ask. Completely different specification. This is what a prompt
should look like before code gets written."

**After code generates with the docblock:**
"Read that assumption block. That's QA's test plan. The AI wrote it
for them."

**Opening Agent Teams:**
"Now here's where it gets interesting. This is brand new from Anthropic —
still experimental — and we're running it live right now."

Type: `/guardrail-debate src/rate-limiter.ts`

"Three agents. Parallel. Each one trying to break what the other built.
This is the closest thing to a real adversarial code review I've seen from AI."

---

## After the Talk — Post Checklist

- [ ] Drop the GitHub link in the LinkedIn post comments
- [ ] Post a follow-up LinkedIn post with a photo from the event
- [ ] Tag BrowserStack in the follow-up
- [ ] Reply to comments on the original post within 24 hours
