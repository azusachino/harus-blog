---
title: Monthly Refresh 2026.11
created: 2026-11-30
description: unread commits kept in production, unread chapters pulled from the blog
categories:
  - refresh
slug: month-refresh-2026-11
comments: true
---

November had one large project and one long illness in it. hawk-operator, an internal platform built on the Kubernetes operator pattern, reached staging on the 13th and GA on the 19th. In the same week I deleted 116 chapters of agent-written exposition from this blog, and I have not settled whether those two decisions came from the same judgment or from opposite ones.

<!-- more -->

## keyword

- unread commits kept, unread chapters pulled
- one idea worth keeping from a month of study
- three runs in the first week, then none

## journal

### Work & Systems

The 9th was when Claude Code Max showed me what it changed: no rigid five-hour window, so more of the day went to attempts instead of to waiting. On the 10th I put Fable on the operator. Opus had already done a good job, so we simply continued on the approved path.

That week I changed my mind about building everything myself. I did not have much sense for the stuff, but I could take projects that already worked, fork them and modify them until they met my expectations. Whether that teaches me anything is a different ledger, and the answer is in the paragraph below.

The plan was easy to write; the workload did not fit inside it. Agents had no idea what the work was unless I specified the current status every time, and the direction was not designated, so it needed correction. Splitting the work across sub-agents in separate worktrees helped and cost me something: I could not connect to a sub-agent directly, and each worktree spent its own tokens proving that `make check` passed before it handed anything back. Staging on the 13th, with the MM cases working as expected.

What hurt most was the 16th, when I had to wait for someone else's permission to check the result on rehe. GA landed on the 19th with the gaps and fixes it exposed, and it was still GA when I said so again on the 25th. On the 20th I refactored the operator into sections that can be added without collisions, and ported the cases from the integration and QA test plans. Verification took most of the day. Practising multi-agent, fast-pace work is still an open problem, not a solved one.

The ledger has two entries. Roughly $300 of Claude usage and about 1,300 commits, of which I have read a small fraction. Against that: features went through the verification phase, the regression gates held, the plan was milestone-based, and the live dev environment answered questions that no document would have. What I cannot claim is that I understand the system. On the 19th I also wrote down that I had not spent much attention on my own projects.

The 30th was better for a plain reason: work and personal learning were separate, which they had not been for weeks.

### Engineering & Craft

The notes vault changed shape in the first week. Courses became top-level tracks instead of a nested pile, one folder layout for all of them, revision pages with diagrams for TCP/IP, systems performance and database internals, and callouts moved to the container syntax the renderer expects. On the 21st the whole year got audited in one sitting: the learning gaps, the 2026 catch-up, the habits, a training plan, the 2027 draft. Four of them were drafted by an agent, and the learning gaps one says outright that I have not reviewed it. That is the practice I wanted. It is also a tidy way to defer the review, and the 21st and 22nd are both logged as "nothing".

Two posts went up early in the month: [Proof of effort](/tech/proof-of-effort/) on the 3rd, the [Linux performance observability post](/tech/brendan-gregg-linux-performance-observability/) on the 5th. Then a series audit, a beginner rewrite of the math and LLM series, a slug override so a renumbered chapter keeps its URL, Archify pinned as the diagram renderer, and CI pinned its Markdown formatter, rumdl, to 0.3.4 because 0.3.5 was under three days old and reformatted list spacing, failing the gate on posts nobody had touched.

On the 19th I withdrew all 18 series that agents drafted in November. That included the beginner rewrite from the 8th. 116 chapters and their diagrams, gone from the public site, no redirects. The four series I wrote in 2021 and 2022 stay at their URLs. A URL is a promise on this blog, and I broke it on purpose: a hundred chapters of tidy, unverified exposition is worse than a 404. The content moved to the vault, and the site's rules now say a series chapter is written by me.

The CV was rebuilt on the 3rd and refreshed on the 4th, from one YAML file rendering both the page and the PDF.

Study produced one idea and one decision. On the 17th I captured the whole AI/LLM systems column and studied through lesson 07, and added a from-scratch LLM course to the study path. On the 18th I finished one chapter, from token and embedding up to something like intelligence, and it was hard to follow from the text alone. On the 24th another day on the same course, and on the 25th I finished 轩辕's public AI course and finally got some idea of the transformer. That was the idea. The decision came from the finance side: the column on the 9th, the Japanese finance book done at the introduction level by the 10th, and NISA as the first move from it.

### Life, Downtime & Culture

On the 14th I picked up the My Number card, nearly three months in. Food from Kawaguchi, then a hot pot at noon where the lamb and pork were the wrong choice and two vegetables were not enough. We filled in the group-application forms for the tennis courts at Nishi-Aoki park, and had lamb-rib pot for dinner. That was the best meal of the week, especially with more mantou dropped in.

The 15th I stayed home. The run I had planned was cancelled by rain, I took a nap, and I hardly touched agents or LLMs all day.

The 23rd the wrong feeling in my throat was still there, and by the 27th it was a sick leave and a confirmed infection, the second one this year and close to the September symptoms. GTA 6 filled the 27th to the 29th. I waited a few days after launch, read the negative reviews, and bought it anyway. On PS5 it runs well, and the PlayStation Portal let me play from bed. Three days, half the story in, and I have not skipped a line of dialogue. The play is thinner than the story: drive, rob, escape. What I want is the mini-games, fishing and racing, a day where nobody gets hurt.

Running: about three runs in the first week of the month, and nothing after them.

## conclusion

There is a double standard in November. The 1,300 commits I have not read are the same kind of object as the 116 chapters I pulled from the blog. Code that reached GA with passing gates was allowed to stay unread. Prose that no gate could check was not, and I moved it out of public view inside two weeks. Either I trust a broken platform to fail loudly in a staging environment while a wrong tutorial sits there looking plausible, or I have one standard for the work that pays me and another for the work that represents me.

The resolution below is the third case. It adopts a catch-up, a habit list and a training plan that agents drafted, and I have not checked them line by line. The only difference between those notes and the withdrawn chapters is that nobody outside my vault can read them.

November's honest total: one platform to GA, two posts out, one idea from a month of study, and a week 48 where the answer to "what moved on the OKR" was "absolutely nothing". The binding constraint was review attention, and behind it a throat that closed the month early.

Got something to do is one way to live, I suppose.

## resolution

Against the 2026 H2 OKRs, and against the catch-up an agent scored on the 21st for me to correct. November went almost entirely to off-plan work; what follows is what is left of the year.

- **O1 (running):** three runs in the first week, then none. The 500km target is gone. Run once every weekend through 12-31, and start the training plan on 12-01 as written: two short gym sessions on Tuesday and Friday, the weekend run outdoors, the treadmill for warm-up only.
- **O2 (piano):** nothing since July. Deferred whole to 2027, no new repertoire started in December.
- **O3 (working systems):** the operator is not one of the KRs, and I still cannot score the Flink app's 30 unattended days or the aeron-rs parity suite from memory. Scoring them is part of the work. The rating card has been open since May, so the December move is the two-hour session: three domains, current level, a route written down.
- **O4 (reading into compounding):** one synthesis note, written as the one-page investment policy, because that is the one lesson I already have a decision for.
- **O5 (money as a system):** build the net-worth tracker and get two points in it, November and December, and automate the NISA contribution now that the column and the finance book agree.
- **O6 (life admin):** the visa paperwork and the October trip are done. French moves to 2027 with an exam date attached, not another "15 minutes a morning".
- **Habits (from 12-01):** the daily study session and the Sunday money hour, plus training as the third habit by my own exception.

## sharing

- https://www.anthropic.com/research/migrating-api-to-rust
  - Three layers of loops with a human above them, and the part I needed: what the human is for. The memory section is the thin one, and it is the one I stumbled on this month.
- https://www.xuanyuancode.com/ai-llm/lessons/tf-transformer
  - The written lesson behind 轩辕's video course. Attention stopped being a diagram I could recite and became something I could follow, which is more than the from-scratch chapter managed.
- https://x.com/addyosmani/status/2117512471930167377
  - The argument I kept needing: judgment is the part that does not delegate. I restated the operator's status before every task because the model could not infer it, and the restating turned out to be the job.
- [/cv/](/cv/)
  - Rebuilt from one YAML file on the 3rd, refreshed the next day. It lists what I am willing to defend in an interview, which is not the same list as what I shipped in November.
