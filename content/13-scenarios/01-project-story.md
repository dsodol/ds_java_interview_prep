---
id: project-story
title: How do you talk about a difficult problem you solved?
level: easy
java: any
---

## Short answer

Pick one real story and tell it in two minutes: the situation, what *you* did and why, and the result with a number. End with what you learned. Prepare three stories that cover a technical problem, a disagreement and a mistake.

<details>
<summary><strong>Deep dive</strong></summary>

**A structure that works**

| Part | Share | Question it answers |
|---|---|---|
| Situation | 20% | What was the system, and why did the problem matter? |
| Your actions | 60% | What did you check, rule out, decide? |
| Result | 10% | What got better, and by how much? |
| Lesson | 10% | What would you do differently? |

**Weak:** "We had performance problems and fixed them with a cache."

**Strong:** "Our order page took 4 seconds at the 95th percentile. I recorded a profile in production and saw 200 identical queries per request, an N+1 problem. I replaced them with one query. That brought it to 300 ms. A cache would have been quicker to add, but it would have hidden the cause. Since then, a test fails if that page runs more than five queries."

The second answer shows how you *think*: you measured, found the cause, considered an alternative and made sure it doesn't come back.

**Prepare for the follow-ups.** Interviewers go deeper until you reach the limit. Choose stories where you know the details.

**Three stories to have ready**

1. A technical problem you analyzed yourself
2. A disagreement, and how you found a solution together
3. A mistake of yours, and what changed afterwards

</details>

## Likely follow-ups

- **What if you worked in a team?** Say "we" for the team's work and "I" for your part. Interviewers want to know what you did.
- **What if you have no numbers?** Estimate honestly: "about half", "from daily to once a month". Don't invent any.
- **What should you ask at the end?** Something you really want to know: how the team releases, what was hard recently, what you'd do in your first three months.

## Common trap

Telling the story of the whole company before you get to your part. After 30 seconds, it should be clear what the problem was.
