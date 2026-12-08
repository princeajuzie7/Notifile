import type { ToolMeta } from "./types";

export const TOOLS_GONE: ToolMeta[] = [
  {
    slug: "mac-notification-history",
    group: "gone",
    name: "Mac Notification History Finder",
    short: "Find an old notification on your Mac, or learn where it went.",
    title: "Mac Notification History: How to See Old Notifications",
    description:
      "macOS has no notification history. See what Notification Center still has, where a cleared notification went, and how to find its content in the app that sent it.",
    h1: "Mac notification history finder",
    lead: "macOS has no notification history. Notification Center shows recent notifications until you clear them or they age out, and a cleared notification is deleted for good. Pick what happened to yours to see where it can still be found.",
    keywords: [
      "mac notification history",
      "see old notifications mac",
      "notification center history mac",
      "recover cleared notifications mac",
      "where do notifications go on mac",
      "view past notifications macos",
      "deleted notifications mac",
      "macos notification log",
      "find old notification mac",
    ],
    category: "UtilitiesApplication",
    faq: [
      {
        q: "Does macOS have a notification history?",
        a: "No. macOS only shows what's currently in Notification Center. Once you clear a notification, or it ages out, macOS deletes it and keeps no history you can open.",
      },
      {
        q: "How do I see recent notifications on a Mac?",
        a: "Click the date and time at the right end of the menu bar, or swipe left from the right edge of the trackpad with two fingers. Scroll past the widgets and click an app's stack to expand it.",
      },
      {
        q: "Can I recover a notification I cleared on my Mac?",
        a: "Not from macOS. Clearing deletes it immediately and there's no undo. The content is usually still inside the app that sent it, such as the message in WhatsApp or the email in Mail.",
      },
      {
        q: "Where does macOS store notifications?",
        a: "In a database at ~/Library/Group Containers/group.com.apple.usernoted/db2/db. It's protected, so only apps with Full Disk Access can read it, and it only holds what Notification Center is currently showing.",
      },
      {
        q: "Why did a notification disappear before I cleared it?",
        a: "Usually because the app withdrew it, for example after you read the message on your iPhone, or because Notification Center trimmed older notifications. A sender deleting a message also removes its notification.",
      },
      {
        q: "How can I keep every notification on my Mac?",
        a: "Use an app that copies notifications out as they arrive. Notifile reads macOS's notification store, read-only, and keeps every notification on your Mac, searchable and sorted into categories. Nothing is uploaded.",
      },
    ],
    aside: {
      title: "macOS forgets. Notifile doesn't.",
      text: "Notifile keeps every notification the moment it arrives, sorts it, and shows the ones macOS has already deleted. No account, nothing uploaded.",
      href: "/#why",
      label: "See what macOS forgets →",
    },
  },
  {
    slug: "deleted-whatsapp-message-checker",
    group: "gone",
    name: "Deleted WhatsApp Message Checker",
    short: "Can you still read a WhatsApp message the sender deleted?",
    title: "Read Deleted WhatsApp Messages: Can You Still See It?",
    description:
      "Find out if a deleted WhatsApp message can still be read on your Mac, iPhone or Android, and how. Honest answers, no account access, no apps that promise miracles.",
    h1: "Deleted WhatsApp message checker",
    lead: "A deleted WhatsApp message can only be read if its notification was saved before the sender deleted it. On Android, notification history keeps it for about 24 hours if you switched it on first. On iPhone there's no way, and on a Mac only an app that keeps notifications, like Notifile, still has it.",
    keywords: [
      "read deleted whatsapp messages",
      "see deleted whatsapp messages",
      "whatsapp this message was deleted",
      "recover deleted whatsapp message",
      "deleted whatsapp messages mac",
      "deleted whatsapp messages iphone",
      "android notification history whatsapp",
      "whatsapp delete for everyone recover",
    ],
    category: "UtilitiesApplication",
    faq: [
      {
        q: "Can I read a WhatsApp message after it was deleted for everyone?",
        a: "Only if its notification was saved before it was deleted. WhatsApp removes the message and withdraws its notification, so the text survives only in Android's notification history or in an app on your Mac that keeps notifications.",
      },
      {
        q: "How do I see deleted WhatsApp messages on Android?",
        a: "Turn on Settings › Notifications › Notification history. From then on Android keeps notifications for about 24 hours, including WhatsApp messages that are later deleted. It can't show anything from before you switched it on.",
      },
      {
        q: "Can I see deleted WhatsApp messages on iPhone?",
        a: "No. iOS has no notification history, and no app can read other apps' notifications on iPhone. Once the message is deleted, its notification is gone too.",
      },
      {
        q: "Can I see deleted WhatsApp messages on a Mac?",
        a: "Yes, if an app that keeps notifications was running when the message arrived. Notifile copies every notification out of macOS and, when a message vanishes while the rest of the chat stays, keeps it and marks it Unsent.",
      },
      {
        q: "Can I recover a deleted WhatsApp photo or voice note?",
        a: "Not from a notification. Notifications only hold a label such as “Photo” or “Voice message”, never the file itself.",
      },
      {
        q: "Are apps that promise to recover deleted WhatsApp messages safe?",
        a: "Be careful with them. Anything that can work only reads notifications as they arrive; anything that asks for your WhatsApp login, a QR scan or a backup upload is asking for access to your whole account.",
      },
    ],
    aside: {
      title: "They unsent it. You still read it.",
      text: "Notifile keeps every message that reaches your Mac as a notification. When the sender deletes one, it stays in Notifile, marked Unsent.",
      href: "/#unsent",
      label: "See how Unsent works →",
    },
  },
  {
    slug: "how-long-mac-keeps-notifications",
    group: "gone",
    name: "How Long Does My Mac Keep Notifications?",
    short: "Check whether a notification is still in Notification Center.",
    title: "How Long Does a Mac Keep Notifications?",
    description:
      "A Mac keeps notifications until you clear them, usually a few days at most, with no history after that. Enter when yours arrived to see if it's likely still there.",
    h1: "How long does my Mac keep notifications?",
    lead: "Usually a few days at most, and only until you clear them. Apple doesn't publish an exact period: Notification Center trims older notifications, apps withdraw their own once you've read them, and anything you clear is deleted at once.",
    keywords: [
      "how long does mac keep notifications",
      "notification center retention mac",
      "how long do notifications stay mac",
      "mac notifications disappear",
      "macos notification history length",
      "why do notifications disappear mac",
      "notification center clears itself",
      "keep notifications longer mac",
    ],
    category: "UtilitiesApplication",
    faq: [
      {
        q: "How long does a Mac keep notifications?",
        a: "Until you clear them, and usually no more than a few days. Apple doesn't publish an exact retention period, and macOS keeps no history once a notification is removed.",
      },
      {
        q: "Why do notifications disappear from Notification Center on their own?",
        a: "Either the app withdrew them, often because you read the message on another device or in the app, or Notification Center trimmed older ones. A sender deleting a message removes its notification too.",
      },
      {
        q: "Can I make my Mac keep notifications longer?",
        a: "Not with a macOS setting. An app like Notifile can keep every notification for as long as you choose by copying it out of macOS as it arrives.",
      },
      {
        q: "Does clearing a notification delete it?",
        a: "Yes. Clearing a notification, or using Clear All, removes it from Notification Center immediately, and macOS keeps no copy.",
      },
      {
        q: "Does reading a message in the app remove its notification?",
        a: "Often, yes. Messages, Mail, WhatsApp and many other apps remove their notifications once you've read the message, on your Mac or another device signed in to the same account.",
      },
      {
        q: "Is this calculator exact?",
        a: "No. It's an estimate from how Notification Center behaves, because Apple doesn't document a fixed time. If it matters, check Notification Center right away.",
      },
    ],
    aside: {
      title: "Keep them for as long as you like.",
      text: "Notifile keeps every notification on your Mac, for a year, forever, or anything in between. No account, and nothing leaves your Mac.",
      href: "/#why",
      label: "See what macOS forgets →",
    },
  },
  {
    slug: "read-without-seen",
    group: "gone",
    name: "Read Messages Without “Seen”",
    short: "Read WhatsApp, Instagram and more without sending a read receipt.",
    title: "Read Messages Without Seen: WhatsApp, Instagram & More",
    description:
      "Read messages without the sender seeing it in WhatsApp, Instagram, Messenger, iMessage, Telegram and more. What each app shows, and the settings that turn it off.",
    h1: "Read messages without “Seen”",
    lead: "Read it in the notification. Most messages arrive with their full text in the notification, and reading it there doesn't open the chat, so no read receipt is sent. Pick an app to see what the sender sees and whether you can switch receipts off.",
    keywords: [
      "read messages without seen",
      "read whatsapp without blue ticks",
      "read instagram dm without seen",
      "read messenger without seen",
      "turn off read receipts",
      "imessage read receipts off",
      "telegram hide read time",
      "teams read receipts off",
      "read without opening app",
    ],
    category: "UtilitiesApplication",
    faq: [
      {
        q: "How do I read a message without the sender knowing?",
        a: "Read it in the notification. Reading the preview doesn't open the chat, so the app doesn't send a read receipt. Replying from the notification usually does mark it as read.",
      },
      {
        q: "Can I turn off blue ticks on WhatsApp?",
        a: "Yes: WhatsApp › Settings › Privacy › Read receipts. It works both ways, so you won't see other people's blue ticks either, and group chats still send them.",
      },
      {
        q: "Can I read an Instagram DM without it saying Seen?",
        a: "Yes, from the notification. Recent versions of Instagram also have a Show read receipts switch in the messages settings, for all chats or one chat.",
      },
      {
        q: "Does Slack or Discord have read receipts?",
        a: "No. Neither Slack nor Discord tells people when you've read their message, though your online status can still be visible.",
      },
      {
        q: "Can I hide read receipts on Telegram?",
        a: "Not the ticks. Telegram Premium can hide when you read a message, but private chats still show that it was read.",
      },
      {
        q: "What are the limits of reading notifications?",
        a: "Long messages get cut short, photos and voice notes show only as a label, muted chats don't notify, and apps set to hide previews show only the sender. On a Mac, Notifile keeps the full text of every notification so you can read it later.",
      },
    ],
    aside: {
      title: "Read everything. Mark nothing as read.",
      text: "Notifile keeps the text of every notification on your Mac, so you can read WhatsApp, Slack or Instagram messages in full without opening the apps.",
      href: "/#peek",
      label: "See how reading without opening works →",
    },
  },
];
