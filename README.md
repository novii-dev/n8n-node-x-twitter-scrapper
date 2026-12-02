# n8n node: X.com Twitter API Scraper

Scrape tweets from X (Twitter) by keyword, advanced search query, hashtag, profile, list or tweet URL, including replies to a tweet. Filter by date, language, engagement, media and verified authors. Get text, views, likes, retweets and author data. No login.

This community node runs the [X.com Twitter API Scraper](https://apify.com/xtdata/twitter-x-scraper?fpr=7hce1m) Actor on [Apify](https://apify.com?fpr=7hce1m) and
returns its results to your workflow, one n8n item per result. It also works as a tool for the n8n
AI Agent.

## Installation

1. In n8n, go to **Settings > Community Nodes**.
2. Select **Install**, enter `n8n-nodes-twitter-x-scraper` and confirm.

For self-hosted n8n you can also run `npm install n8n-nodes-twitter-x-scraper` in your n8n custom nodes folder.
See the [n8n community nodes docs](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

You need an [Apify account](https://console.apify.com/sign-up?fpr=7hce1m). In the node, pick one of:

- **API Key**: paste your token from [Apify Console > Settings > API & Integrations](https://console.apify.com/settings/integrations).
- **OAuth2**: sign in with Apify (n8n cloud).

The Actor is billed to your Apify account. See the pricing on the [Actor page](https://apify.com/xtdata/twitter-x-scraper?fpr=7hce1m).

## Parameters

Only the fields you fill in are sent to the Actor; empty fields use the Actor's own defaults.

| Parameter | Type | Default | Description |
|---|---|---|---|
| **Start URLs**<br>`startUrls` | List |  | X (Twitter) URLs: profiles, /with_replies, /media, searches, hashtags and lists. Both x.com and twitter.com work, and plain handles are accepted. Single tweet URLs need "Scrape replies". The filters below do not apply to these URLs. |
| **Search terms**<br>`searchTerms` | List |  | Search terms, with support for the advanced search operators listed at https://github.com/igorbrigadir/twitter-advanced-search. One term per line. |
| **Twitter handles (usernames)**<br>`twitterHandles` | List |  | Usernames to get tweets from, with or without @. |
| **Tweet IDs**<br>`tweetIds` | List |  | Tweet IDs or tweet URLs whose replies you want. Requires "Scrape replies". |
| **Scrape replies**<br>`scrapeReplies` | Boolean | `false` | For tweet URLs and tweet IDs, gets the tweets of their conversation. Works best with the first tweet of a conversation. |
| **Conversation IDs**<br>`conversationIds` | List |  | IDs of the first tweet of conversations. Gets the tweets of each conversation, newest first. |
| **Maximum number of items per query**<br>`maxItems` | Number | `50` | Maximum number of tweets for EACH query (each URL, search term, handle or conversation). With sort "Both", the limit applies to Top and Latest separately. To limit the whole run, use the maximum charged results or maximum cost in the run options. Default: 5000. |
| **Sort By**<br>`sort` | Option | `Top` | Sorts search results by the given option. If you are getting low results, try Top instead of Latest. "Both" runs Top and Latest for the same query and removes tweets found by both. Search URLs with f=live always include Latest. Profile URLs and handles always return the profile timeline, newest firs |
| **Tweet language**<br>`tweetLanguage` | Option | `English` | Restricts tweets to the given language, given by an ISO 639-1 code. |
| **Only verified users**<br>`onlyVerifiedUsers` | Boolean | `false` | If selected, only returns tweets by users who are verified. Applies to search terms only. |
| **Only Twitter Blue**<br>`onlyTwitterBlue` | Boolean | `false` | If selected, only returns tweets by users who are Twitter Blue subscribers. |
| **Only image**<br>`onlyImage` | Boolean | `false` | If selected, only returns tweets that contain images. |
| **Only video**<br>`onlyVideo` | Boolean | `false` | If selected, only returns tweets that contain videos. |
| **Only quote**<br>`onlyQuote` | Boolean | `false` | If selected, only returns tweets that are quotes. |
| **From user**<br>`author` | Text |  | Only tweets from this username. Applies to search terms only. |
| **In reply to user**<br>`inReplyTo` | Text |  | Only replies to this username. Applies to search terms only. |
| **Mentioning user**<br>`mentioning` | Text |  | Only tweets that mention this username. Applies to search terms only. |
| **Minimum likes**<br>`minimumFavorites` | Number | `0` | Only tweets with at least this many likes. Applies to search terms only. |
| **Minimum retweets**<br>`minimumRetweets` | Number | `0` | Only tweets with at least this many retweets. Applies to search terms only. |
| **Minimum replies**<br>`minimumReplies` | Number | `0` | Only tweets with at least this many replies. Applies to search terms only. |
| **Near location**<br>`geotaggedNear` | Text |  | Only tweets sent near this place, for example "San Francisco". Applies to search terms only. |
| **Within radius**<br>`withinRadius` | Text |  | Distance for "Near location", for example 15km or 10mi. Applies to search terms only. |
| **Geocode**<br>`geocode` | Text |  | Latitude, longitude and radius, for example 37.7764685,-122.4172004,10km. Takes priority over "Near location". Applies to search terms only. |
| **Start date**<br>`start` | Text |  | Returns tweets sent after the given date (YYYY-MM-DD). Applies to search terms only. |
| **End date**<br>`end` | Text |  | Returns tweets sent before the given date (YYYY-MM-DD). Applies to search terms only. |
| **Only new tweets (monitoring)**<br>`onlyNewTweets` | Boolean | `false` | The first run returns tweets as usual and remembers them in your account. Later runs return only tweets not returned before. Searches are sorted by Latest in this mode. |
| **Monitor name**<br>`monitorName` | Text |  | Optional name. Runs with different names remember tweets separately. |
| **Include Search Terms**<br>`includeSearchTerms` | Boolean | `false` | If selected, a field will be added to each tweets about the search term that was used to find it. |
| **Custom map function**<br>`customMapFunction` | Text |  | Function that takes each tweet as argument and returns the object to save. It runs in an isolated process with plain JavaScript only (no modules, timers, Buffer or import). See the README for the available globals. It is not intended for filtering: if it returns nothing or fails, the original tweet  |

## Output example

Each dataset item becomes one n8n item. A shortened example (the real items have more fields):

```json
{
  "id": "1936091679343174102",
  "url": "https://x.com/JulianGoldieSEO/status/1936091679343174102",
  "twitterUrl": "https://twitter.com/JulianGoldieSEO/status/1936091679343174102",
  "author": {
    "blocked_by": false,
    "blocking": false,
    "can_media_tag": false,
    "created_at": "Sun May 05 13:14:31 +0000 2013",
    "default_profile_image": false,
    "description": "Get more customers with AI → https://t.co/Ppmk5h9rw3",
    "entities": {},
    "fast_followers_count": 0
  },
  "full_text": "N8N FULL COURSE 5 HOURS (Build &amp; Automate Anything) https://t.co/TdQjdO5JRB",
  "favorite_count": 9890,
  "retweet_count": 1665,
  "reply_count": 116,
  "quote_count": 44,
  "bookmark_count": 23868,
  "bookmarked": false,
  "conversation_id_str": "1936091679343174102",
  "created_at": "Fri Jun 20 16:00:01 +0000 2025",
  "display_text_range": [
    0,
    55
  ],
  "entities": {
    "media": [
      {}
    ]
  },
  "extended_entities": {
    "media": [
      {}
    ]
  },
  "favorited": false,
  "id_str": "1936091679343174102",
  "is_quote_status": false,
  "lang": "en",
  "possibly_sensitive": false,
  "possibly_sensitive_editable": true,
  "retweeted": false,
  "user_id_str": "1405031034",
  "viewCount": 418529
}
```

## How it works

The node starts a run of the Actor with your parameters, waits for it to finish, and returns the
items of the run's dataset. If the run fails without producing any items, the node throws an error
with the run's status message (enable **Continue On Fail** to keep the workflow going).

## Changelog

- **0.1.1** (2026-12-02): published from GitHub Actions with npm provenance; no code changes.
- **0.1.0** (2026-12-02): all current Actor input fields; one n8n item per result (before, a single item with the results under keys "0", "1", ...); the Actor's example (prefill) values are no longer added to your input; failed runs now raise a clear error.

## Links

- [Actor on Apify Store](https://apify.com/xtdata/twitter-x-scraper?fpr=7hce1m)
- [Apify integration with n8n](https://docs.apify.com/platform/integrations/n8n)
- [Report an issue](https://apify.com/xtdata/twitter-x-scraper/issues)

## License

[MIT](LICENSE.md)
