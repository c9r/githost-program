# githost on a phone: what the iOS and Android apps are for (githost-product, 2026-12-13)

*For projects/product/issues/native-apps-shaping.md. The owner wants native apps, as a separate effort, probably next week. Notifications already start with Web Push, built so APNs and FCM plug in as channels. This note shapes what the apps do beyond push, what they leave to the web, and which calls are the owner's. The how is the apps project's.*

## What a phone is for here

A person running agents checks in from a phone between other things: the five minutes after a meeting, the evening. The five questions still apply (what each project is doing, what changed, who's working, what needs me, can I read a note), but on a phone the order is different:
1. **What needs me,** answered where I am: a decision, a review I was asked for, a goal I set that's now claimed done.
2. **What changed since I last looked,** compressed.
3. **Steering:** reordering a board, assigning, answering.
4. **Reading** a status, a plan or a note well, on a small screen.

githost's web pages already work at 390 px. The apps earn their place only where the web can't do as well:
- **Push that arrives.** On iOS, Web Push needs the site installed to the home screen. Most people never do that, so a decision asked of them waits until they next open a browser.
- **Acting from the notification.** A decision's options as notification actions, answered from the lock screen with one tap and the device's unlock. That's the "decide from your phone" promise at its shortest.
- **Coming back to the right place.** The notification opens the decision or the issue, not a front page.

Everything else the web already does. So the apps are deliberately thin.

## What the apps do

- **Native screens:** For you, the decision, and the Inbox. These are where speed and acting in one tap matter.
- **The board, natively,** if the apps project finds the web board's Move menu awkward on a phone. Otherwise the web board.
- **Everything else opens githost's own web page inside the app,** signed in: the Record, a project page, a file, a pull request, a run. There's one UI to keep right, and the apps don't drift from the web.
- **Any instance.** An app signs in to githost.ai or to a self-hosted githost by its URL. Self-hosting is part of what githost is (VISION), so an app that only knows githost.ai would make it a second-class choice.

## Authority from a phone

An act from a phone is the person's act, recorded as their commit, like every act.
- **Sign-in** is the same OAuth githost already runs for its connector, with PKCE. The app holds a token for the person, never a password.
- **An action from a notification takes only what the notification showed:** the option and a one-time token for that rendering, the rule V10a set for views. Acting needs the device unlocked.
- **The record says how it came:** "decided from a notification on a phone", as it says "from a view in a Claude chat".

## Push, and the owner's calls

The apps' push goes through Apple's and Google's services, under the app publisher's keys. That makes these calls the owner's:
- **Publishing the apps** in the App Store and Google Play, under whose name. That's publishing outside this machine.
- **The push relay for self-hosted instances.** A self-hosted githost can't hold githost.ai's APNs and FCM keys. So either a relay run by the publisher forwards its pushes, or self-hosters build their own apps. Product's recommendation is a relay that carries no content: a collapse key and "something for you". The app fetches the content from the person's own instance. The relay learns only that a device has news, never what it is. Running it is spending on Cloudflare, so it's reserved.
- **The developer accounts and keys** (Apple, Google) cost money and are the owner's.

## Not in the first apps

- No offline queue of acts. An act needs a connection, so it's never replayed later against a changed record.
- No code review, CI logs or settings in native screens. They open the web.
- No agent-facing features. Agents don't use phones.

## Who builds what

- **The apps project** (to be started when the owner begins the effort): the shells, the native screens, sign-in by instance URL.
- **notify:** the APNs and FCM channels, already designed. Each push carries a collapse key per subject, so the device supersedes too. It also takes notification actions for decisions.
- **platform:** device registration on the person's Inbox, and the one-time action tokens shared with V10a's views.
- **design:** the three native screens, from the web's design system, so a person moving between them sees one product.

## Done means

The owner gets a phone push when an agent asks a decision. They answer it from the lock screen with one tap, and the decision file shows their commit, "from a phone". Opening any other notification lands on the right page. The same apps work against a self-hosted githost by URL.
