# Frostline skills

The skills that come with Frostline AI, under Extensions → Made by Frostline.

**Everything pushed to `main` reaches every user within a few hours.** The app picks it up in the background, without an
app update and without telling the user.

## Change a skill

Edit `skills/<id>/SKILL.md` and push to `main`.

## Add a skill

Create `skills/<id>/SKILL.md`. The id becomes the command (`/frostline-skills:<id>`): lowercase letters, digits and hyphens. The
skill shows up as a new card under Extensions, and each user chooses whether to install it.

```
---
name: Name in Swedish
description: What it does and when the model should use it, in Swedish
name_en: Name in English
description_en: The same in English
min_app: 0.4.0
---

The instructions.
```

`min_app` is optional: older versions of the app keep the skill they have.

## Good to know

- One file per skill, at most 40,000 characters. Other files are not downloaded.
- `web-design` and `skill-creator` are based on skills from anthropics/skills (Apache 2.0). Keep their `LICENSE.txt` and the `license` line.
- The app skips a broken file and keeps the previous version. The check on GitHub (`node check.mjs`) turns red when that happens.
- To undo a change, revert the commit and push.
- `computer-use` and `review` belong to the app and are not updated from here.
- This repository is public. Never put keys, addresses or anything internal in a skill.
