# FanWars - Product Requirements Document (PRD)

Version: 1.0

Author: Saeed PK

Status: MVP Approved

Launch Target: Before FIFA World Cup 2026 Kickoff

---

# Product Name

FanWars

Tagline:

Predict. Debate. Win.

India's World Cup Prediction Arena.

---

# Vision

FanWars is a football prediction and debate platform built for Indian football fans during FIFA World Cup 2026.

Instead of competing with FIFA, YouTube, ESPN, or sports broadcasters on scores, highlights, and match coverage, FanWars focuses on user-generated engagement through:

* Match predictions
* Polls
* Fan debates
* Hot takes
* Fanbase rankings
* Leaderboards

The platform generates unique community data that cannot be obtained from traditional sports websites.

---

# Problem Statement

Football fans in India constantly:

* Predict match outcomes
* Debate team performances
* Compare football knowledge
* Support favorite teams
* Argue over rankings and results

However these discussions are fragmented across:

* Instagram comments
* WhatsApp groups
* Telegram channels
* YouTube comments
* Twitter/X posts
* Reddit threads

There is no dedicated World Cup platform where Indian fans can:

* Predict matches
* Track prediction accuracy
* Compete against friends
* Represent favorite teams
* Participate in debates
* View fanbase rankings

---

# Product Goal

Become the primary destination for football predictions and fan debates during FIFA World Cup 2026.

---

# Success Metrics

Primary KPI:

Predictions Submitted Per Day

Launch Goal:

* Day 1 → 100+
* Week 1 → 1,000+
* Tournament Goal → 10,000+

Secondary Metrics:

* Daily Active Users
* Poll Participation
* Comments Posted
* Hot Takes Created
* Average Session Time
* User Retention

---

# Target Audience

Primary Audience:

Indian Football Fans

Age:

16 - 40

Regions:

* Kerala
* Karnataka
* Tamil Nadu
* Goa
* Maharashtra
* West Bengal
* Delhi
* Other Indian States

Fan Types:

* Argentina Fans
* Brazil Fans
* Portugal Fans
* France Fans
* Germany Fans
* England Fans
* Casual World Cup Fans

---

# Core Product Principles

1. Community First

Users create value through participation.

2. No Dependency On Expensive Sports APIs

The platform should function even without live sports feeds.

3. Fast Launch

The MVP must be launchable immediately.

4. Competitive Engagement

Every feature should encourage competition.

5. Mobile First

Most users will access through mobile devices.

---

# User Journey

## Landing Page

Headline:

Predict. Debate. Win.

Subheadline:

Join thousands of Indian football fans competing during the FIFA World Cup.

CTA:

Start Predicting

---

## Registration

Required Fields:

* Username
* Email
* Password
* Favorite Team
* State

Optional Fields:

* Profile Picture
* Bio

---

## Dashboard

User sees:

* Upcoming Matches
* Active Polls
* Current Rankings
* Hot Takes
* Recent Discussions

---

# Feature 1: Match Predictions

Purpose:

Allow users to predict match outcomes.

---

## Prediction Types

Winner Prediction

Options:

* Team A
* Team B
* Draw

Score Prediction

Example:

Argentina 2 - 1 Brazil

---

## Rules

Predictions close at kickoff.

Predictions cannot be edited after kickoff.

Only one prediction per user per match.

---

## Scoring System

Correct Winner:

+5 Points

Exact Score:

+15 Points

Maximum:

20 Points Per Match

---

# Feature 2: Fan Polls

Purpose:

Capture public opinion before matches.

---

## Example Poll

Argentina vs Brazil

Who Will Win?

* Argentina
* Brazil
* Draw

---

## Display Statistics

National Results

State-wise Results

Example:

India:

Argentina 62%

Brazil 28%

Draw 10%

Kerala:

Argentina 78%

Brazil 17%

Draw 5%

---

# Feature 3: Hot Takes

Purpose:

Create long-term engagement.

---

## Examples

Messi will score 5+ goals.

Brazil will not reach semi-finals.

France is overrated.

Portugal will reach the final.

---

## User Actions

Agree

Disagree

Comment

Share

---

## Tournament Completion

Hot Takes become:

* Correct
* Wrong

Users receive points for accurate hot takes.

---

# Feature 4: Debate Arena

Purpose:

Enable football discussions.

---

## Structure

Each Match Has:

Single Discussion Thread

Example:

Argentina vs Brazil Discussion

---

## Features

Create Comment

Reply

Upvote

Report

---

## Moderation

Spam Detection

Abuse Detection

AI Moderation

Manual Admin Review

---

# Feature 5: National Leaderboard

Purpose:

Reward football knowledge.

---

## Rankings

Top Predictors In India

Display:

* Rank
* Username
* Points
* Favorite Team

---

# Feature 6: State Leaderboards

Purpose:

Increase local rivalry.

---

## Examples

Top Predictors In Kerala

Top Predictors In Karnataka

Top Predictors In Tamil Nadu

Top Predictors In Maharashtra

---

# Feature 7: Team Leaderboards

Purpose:

Create team competition.

---

Examples:

Top Argentina Fans

Top Brazil Fans

Top Portugal Fans

Top France Fans

---

# Feature 8: Fanbase Accuracy Rankings

Purpose:

Measure prediction accuracy by fanbase.

---

## Calculation

All predictions submitted by supporters of a team are aggregated.

Example:

Argentina Fans Accuracy:

72%

Brazil Fans Accuracy:

65%

Germany Fans Accuracy:

80%

---

## Ranking

1. Germany Fans
2. Argentina Fans
3. Brazil Fans

---

# Feature 9: Match Battle Page

Purpose:

Central engagement hub.

---

## Example

Argentina vs Brazil

Contains:

* Match Details
* Poll Results
* Prediction Statistics
* Fan Confidence Scores
* Discussion Thread
* Hot Takes

---

## Fan Confidence

Argentina Fans:

78% Predict Argentina Victory

Brazil Fans:

66% Predict Brazil Victory

---

# Gamification

Points

Ranks

Badges

Achievements

---

## Example Badges

Prediction Master

Score Genius

Football Analyst

Hot Take King

Debate Champion

---

# Admin Panel

Purpose:

Tournament management.

---

## Features

Create Match

Update Match Result

Delete Match

Moderate Comments

Manage Hot Takes

Ban Users

Review Reports

---

# Database Design

## User

```ts
{
  _id
  username
  email
  password
  profileImage
  favoriteTeam
  state
  points
  badges
  createdAt
}
```

## Match

```ts
{
  _id
  teamA
  teamB
  kickoffTime
  status
  resultA
  resultB
  stage
}
```

## Prediction

```ts
{
  _id
  userId
  matchId
  predictedWinner
  scoreA
  scoreB
  pointsEarned
}
```

## Poll Vote

```ts
{
  _id
  userId
  matchId
  selectedOption
}
```

## Comment

```ts
{
  _id
  userId
  matchId
  content
  upvotes
  createdAt
}
```

## Hot Take

```ts
{
  _id
  authorId
  content
  agreeVotes
  disagreeVotes
  status
}
```

## Report

```ts
{
  _id
  reportedBy
  commentId
  reason
}
```

---

# Technology Stack

Frontend:

* Next.js 15
* TypeScript
* Tailwind CSS
* ShadCN UI

Backend:

* Next.js Server Actions
* Route Handlers

Database:

* MongoDB
* Mongoose

Authentication:

* NextAuth

Deployment:

* Vercel

---

# AI Usage

Allowed:

* Comment Moderation
* Spam Detection
* Toxicity Detection

Not Allowed:

* Match Predictions
* Match Results
* Match Analysis
* Fantasy Recommendations

---

# MVP Scope

Launch Tomorrow

Must Have:

✅ Authentication

✅ User Profiles

✅ Match Management

✅ Predictions

✅ Polls

✅ Comments

✅ National Leaderboard

✅ State Leaderboard

---

Nice To Have:

✅ Hot Takes

✅ Fanbase Accuracy Rankings

✅ Badges

---

Do Not Build For MVP:

❌ Live Scores

❌ Live Commentary

❌ Fantasy Football

❌ Chat Rooms

❌ Direct Messaging

❌ Push Notifications

❌ Mobile Apps

❌ Real-Time Sports Data Integrations

❌ AI Match Summaries

---

# Future Roadmap

Phase 2

* Friend Leagues
* Referral System
* Shareable Prediction Cards
* Team Communities

Phase 3

* Cricket World Cup Support
* Champions League Support
* ISL Support
* Copa America Support

Phase 4

* Mobile Apps
* Influencer Partnerships
* Sponsored Tournaments
* Premium Membership

---

# Final Product Statement

FanWars is a community-driven football prediction and debate platform that transforms football opinions into measurable competition.

The platform does not compete with sports broadcasters for scores or highlights.

Instead, it captures and amplifies what fans naturally do:

Predict.

Debate.

Compete.

Win.
