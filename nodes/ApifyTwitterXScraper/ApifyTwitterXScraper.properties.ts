import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

function getFixedCollectionParam(
	context: IExecuteFunctions,
	paramName: string,
	itemIndex: number,
	optionName: string,
	transformType: 'passthrough' | 'mapValues',
): Record<string, any> {
	const param = context.getNodeParameter(paramName, itemIndex, {}) as { [key: string]: any[] };
	if (!param?.[optionName]?.length) return {};

	let result = param[optionName];
	if (transformType === 'mapValues') {
		result = result.map((item: any) => item.value).filter((value: any) => value !== '');
	}
	return result.length ? { [paramName]: result } : {};
}

function getOptionalParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex);
	return value !== undefined && value !== null && value !== '' ? { [paramName]: value } : {};
}

function getOptionalNumberParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex);
	return typeof value === 'number' && value !== 0 ? { [paramName]: value } : {};
}

export function buildActorInput(context: IExecuteFunctions, itemIndex: number): Record<string, any> {
	return {
		// Start URLs (startUrls)
		...getFixedCollectionParam(context, 'startUrls', itemIndex, 'values', 'mapValues'),
		// Search terms (searchTerms)
		...getFixedCollectionParam(context, 'searchTerms', itemIndex, 'values', 'mapValues'),
		// Twitter handles (usernames) (twitterHandles)
		...getFixedCollectionParam(context, 'twitterHandles', itemIndex, 'values', 'mapValues'),
		// Tweet IDs (tweetIds)
		...getFixedCollectionParam(context, 'tweetIds', itemIndex, 'values', 'mapValues'),
		// Scrape replies (scrapeReplies)
		scrapeReplies: context.getNodeParameter('scrapeReplies', itemIndex),
		// Conversation IDs (conversationIds)
		...getFixedCollectionParam(context, 'conversationIds', itemIndex, 'values', 'mapValues'),
		// Maximum number of items per query (maxItems)
		maxItems: context.getNodeParameter('maxItems', itemIndex),
		// Sort By (sort)
		...getOptionalParam(context, 'sort', itemIndex),
		// Tweet language (tweetLanguage)
		...getOptionalParam(context, 'tweetLanguage', itemIndex),
		// Only verified users (onlyVerifiedUsers)
		onlyVerifiedUsers: context.getNodeParameter('onlyVerifiedUsers', itemIndex),
		// Only Twitter Blue (onlyTwitterBlue)
		onlyTwitterBlue: context.getNodeParameter('onlyTwitterBlue', itemIndex),
		// Only image (onlyImage)
		onlyImage: context.getNodeParameter('onlyImage', itemIndex),
		// Only video (onlyVideo)
		onlyVideo: context.getNodeParameter('onlyVideo', itemIndex),
		// Only quote (onlyQuote)
		onlyQuote: context.getNodeParameter('onlyQuote', itemIndex),
		// From user (author)
		...getOptionalParam(context, 'author', itemIndex),
		// In reply to user (inReplyTo)
		...getOptionalParam(context, 'inReplyTo', itemIndex),
		// Mentioning user (mentioning)
		...getOptionalParam(context, 'mentioning', itemIndex),
		// Minimum likes (minimumFavorites)
		...getOptionalNumberParam(context, 'minimumFavorites', itemIndex),
		// Minimum retweets (minimumRetweets)
		...getOptionalNumberParam(context, 'minimumRetweets', itemIndex),
		// Minimum replies (minimumReplies)
		...getOptionalNumberParam(context, 'minimumReplies', itemIndex),
		// Near location (geotaggedNear)
		...getOptionalParam(context, 'geotaggedNear', itemIndex),
		// Within radius (withinRadius)
		...getOptionalParam(context, 'withinRadius', itemIndex),
		// Geocode (geocode)
		...getOptionalParam(context, 'geocode', itemIndex),
		// Start date (start)
		...getOptionalParam(context, 'start', itemIndex),
		// End date (end)
		...getOptionalParam(context, 'end', itemIndex),
		// Only new tweets (monitoring) (onlyNewTweets)
		onlyNewTweets: context.getNodeParameter('onlyNewTweets', itemIndex),
		// Monitor name (monitorName)
		...getOptionalParam(context, 'monitorName', itemIndex),
		// Include Search Terms (includeSearchTerms)
		includeSearchTerms: context.getNodeParameter('includeSearchTerms', itemIndex),
		// Custom map function (customMapFunction)
		...getOptionalParam(context, 'customMapFunction', itemIndex),
	};
}

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const actorProperties: INodeProperties[] = [
  {
    "displayName": "Start URLs",
    "name": "startUrls",
    "description": "X (Twitter) URLs: profiles, /with_replies, /media, searches, hashtags and lists. Both x.com and twitter.com work, and plain handles are accepted. Single tweet URLs need \"Scrape replies\". The filters below do not apply to these URLs.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Search terms",
    "name": "searchTerms",
    "description": "Search terms, with support for the advanced search operators listed at https://github.com/igorbrigadir/twitter-advanced-search. One term per line.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": "",
            "placeholder": "web scraping"
          }
        ]
      }
    ]
  },
  {
    "displayName": "Twitter handles (usernames)",
    "name": "twitterHandles",
    "description": "Usernames to get tweets from, with or without @.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Tweet IDs",
    "name": "tweetIds",
    "description": "Tweet IDs or tweet URLs whose replies you want. Requires \"Scrape replies\".",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Scrape replies",
    "name": "scrapeReplies",
    "description": "For tweet URLs and tweet IDs, gets the tweets of their conversation. Works best with the first tweet of a conversation.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Conversation IDs",
    "name": "conversationIds",
    "description": "IDs of the first tweet of conversations. Gets the tweets of each conversation, newest first.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Maximum number of items per query",
    "name": "maxItems",
    "description": "Maximum number of tweets for EACH query (each URL, search term, handle or conversation). With sort \"Both\", the limit applies to Top and Latest separately. To limit the whole run, use the maximum charged results or maximum cost in the run options. Default: 5000.",
    "required": false,
    "default": 50,
    "type": "number",
    "typeOptions": {
      "minValue": 0
    }
  },
  {
    "displayName": "Sort By",
    "name": "sort",
    "description": "Sorts search results by the given option. If you are getting low results, try Top instead of Latest. \"Both\" runs Top and Latest for the same query and removes tweets found by both. Search URLs with f=live always include Latest. Profile URLs and handles always return the profile timeline, newest first; to search inside a profile, use a search term like \"from:NASA moon\".",
    "required": false,
    "default": "Top",
    "type": "options",
    "options": [
      {
        "name": "Top",
        "value": "Top"
      },
      {
        "name": "Latest",
        "value": "Latest"
      },
      {
        "name": "Both",
        "value": "Both"
      }
    ]
  },
  {
    "displayName": "Tweet language",
    "name": "tweetLanguage",
    "description": "Restricts tweets to the given language, given by an ISO 639-1 code.",
    "required": false,
    "default": "en",
    "type": "options",
    "options": [
      {
        "name": "Abkhazian",
        "value": "ab"
      },
      {
        "name": "Afar",
        "value": "aa"
      },
      {
        "name": "Afrikaans",
        "value": "af"
      },
      {
        "name": "Akan",
        "value": "ak"
      },
      {
        "name": "Albanian",
        "value": "sq"
      },
      {
        "name": "Amharic",
        "value": "am"
      },
      {
        "name": "Arabic",
        "value": "ar"
      },
      {
        "name": "Aragonese",
        "value": "an"
      },
      {
        "name": "Armenian",
        "value": "hy"
      },
      {
        "name": "Assamese",
        "value": "as"
      },
      {
        "name": "Avaric",
        "value": "av"
      },
      {
        "name": "Avestan",
        "value": "ae"
      },
      {
        "name": "Aymara",
        "value": "ay"
      },
      {
        "name": "Azerbaijani",
        "value": "az"
      },
      {
        "name": "Bambara",
        "value": "bm"
      },
      {
        "name": "Bashkir",
        "value": "ba"
      },
      {
        "name": "Basque",
        "value": "eu"
      },
      {
        "name": "Belarusian",
        "value": "be"
      },
      {
        "name": "Bengali",
        "value": "bn"
      },
      {
        "name": "Bislama",
        "value": "bi"
      },
      {
        "name": "Bosnian",
        "value": "bs"
      },
      {
        "name": "Breton",
        "value": "br"
      },
      {
        "name": "Bulgarian",
        "value": "bg"
      },
      {
        "name": "Burmese",
        "value": "my"
      },
      {
        "name": "Catalan",
        "value": "ca"
      },
      {
        "name": "Chamorro",
        "value": "ch"
      },
      {
        "name": "Chechen",
        "value": "ce"
      },
      {
        "name": "Chichewa",
        "value": "ny"
      },
      {
        "name": "Chinese",
        "value": "zh"
      },
      {
        "name": "Church Slavic",
        "value": "cu"
      },
      {
        "name": "Chuvash",
        "value": "cv"
      },
      {
        "name": "Cornish",
        "value": "kw"
      },
      {
        "name": "Corsican",
        "value": "co"
      },
      {
        "name": "Cree",
        "value": "cr"
      },
      {
        "name": "Croatian",
        "value": "hr"
      },
      {
        "name": "Czech",
        "value": "cs"
      },
      {
        "name": "Danish",
        "value": "da"
      },
      {
        "name": "Divehi",
        "value": "dv"
      },
      {
        "name": "Dutch",
        "value": "nl"
      },
      {
        "name": "Dzongkha",
        "value": "dz"
      },
      {
        "name": "English",
        "value": "en"
      },
      {
        "name": "Esperanto",
        "value": "eo"
      },
      {
        "name": "Estonian",
        "value": "et"
      },
      {
        "name": "Ewe",
        "value": "ee"
      },
      {
        "name": "Faroese",
        "value": "fo"
      },
      {
        "name": "Fijian",
        "value": "fj"
      },
      {
        "name": "Finnish",
        "value": "fi"
      },
      {
        "name": "French",
        "value": "fr"
      },
      {
        "name": "Western Frisian",
        "value": "fy"
      },
      {
        "name": "Fulah",
        "value": "ff"
      },
      {
        "name": "Scottish Gaelic",
        "value": "gd"
      },
      {
        "name": "Galician",
        "value": "gl"
      },
      {
        "name": "Ganda",
        "value": "lg"
      },
      {
        "name": "Georgian",
        "value": "ka"
      },
      {
        "name": "German",
        "value": "de"
      },
      {
        "name": "Greek",
        "value": "el"
      },
      {
        "name": "Kalaallisut",
        "value": "kl"
      },
      {
        "name": "Guarani",
        "value": "gn"
      },
      {
        "name": "Gujarati",
        "value": "gu"
      },
      {
        "name": "Haitian Creole",
        "value": "ht"
      },
      {
        "name": "Hausa",
        "value": "ha"
      },
      {
        "name": "Hebrew",
        "value": "he"
      },
      {
        "name": "Herero",
        "value": "hz"
      },
      {
        "name": "Hindi",
        "value": "hi"
      },
      {
        "name": "Hiri Motu",
        "value": "ho"
      },
      {
        "name": "Hungarian",
        "value": "hu"
      },
      {
        "name": "Icelandic",
        "value": "is"
      },
      {
        "name": "Ido",
        "value": "io"
      },
      {
        "name": "Igbo",
        "value": "ig"
      },
      {
        "name": "Indonesian",
        "value": "id"
      },
      {
        "name": "Interlingua",
        "value": "ia"
      },
      {
        "name": "Interlingue",
        "value": "ie"
      },
      {
        "name": "Inuktitut",
        "value": "iu"
      },
      {
        "name": "Inupiaq",
        "value": "ik"
      },
      {
        "name": "Irish",
        "value": "ga"
      },
      {
        "name": "Italian",
        "value": "it"
      },
      {
        "name": "Japanese",
        "value": "ja"
      },
      {
        "name": "Javanese",
        "value": "jv"
      },
      {
        "name": "Kannada",
        "value": "kn"
      },
      {
        "name": "Kanuri",
        "value": "kr"
      },
      {
        "name": "Kashmiri",
        "value": "ks"
      },
      {
        "name": "Kazakh",
        "value": "kk"
      },
      {
        "name": "Khmer",
        "value": "km"
      },
      {
        "name": "Kikuyu",
        "value": "ki"
      },
      {
        "name": "Kinyarwanda",
        "value": "rw"
      },
      {
        "name": "Kirghiz",
        "value": "ky"
      },
      {
        "name": "Komi",
        "value": "kv"
      },
      {
        "name": "Kongo",
        "value": "kg"
      },
      {
        "name": "Korean",
        "value": "ko"
      },
      {
        "name": "Kuanyama",
        "value": "kj"
      },
      {
        "name": "Kurdish",
        "value": "ku"
      },
      {
        "name": "Lao",
        "value": "lo"
      },
      {
        "name": "Latin",
        "value": "la"
      },
      {
        "name": "Latvian",
        "value": "lv"
      },
      {
        "name": "Limburgan",
        "value": "li"
      },
      {
        "name": "Lingala",
        "value": "ln"
      },
      {
        "name": "Lithuanian",
        "value": "lt"
      },
      {
        "name": "Luba-Katanga",
        "value": "lu"
      },
      {
        "name": "Luxembourgish",
        "value": "lb"
      },
      {
        "name": "Macedonian",
        "value": "mk"
      },
      {
        "name": "Malagasy",
        "value": "mg"
      },
      {
        "name": "Malay",
        "value": "ms"
      },
      {
        "name": "Malayalam",
        "value": "ml"
      },
      {
        "name": "Maltese",
        "value": "mt"
      },
      {
        "name": "Manx",
        "value": "gv"
      },
      {
        "name": "Maori",
        "value": "mi"
      },
      {
        "name": "Marathi",
        "value": "mr"
      },
      {
        "name": "Marshallese",
        "value": "mh"
      },
      {
        "name": "Mongolian",
        "value": "mn"
      },
      {
        "name": "Nauru",
        "value": "na"
      },
      {
        "name": "Navajo",
        "value": "nv"
      },
      {
        "name": "North Ndebele",
        "value": "nd"
      },
      {
        "name": "South Ndebele",
        "value": "nr"
      },
      {
        "name": "Ndonga",
        "value": "ng"
      },
      {
        "name": "Nepali",
        "value": "ne"
      },
      {
        "name": "Norwegian",
        "value": "no"
      },
      {
        "name": "Norwegian Bokmål",
        "value": "nb"
      },
      {
        "name": "Norwegian Nynorsk",
        "value": "nn"
      },
      {
        "name": "Sichuan Yi",
        "value": "ii"
      },
      {
        "name": "Occitan",
        "value": "oc"
      },
      {
        "name": "Ojibwa",
        "value": "oj"
      },
      {
        "name": "Oriya",
        "value": "or"
      },
      {
        "name": "Oromo",
        "value": "om"
      },
      {
        "name": "Ossetian",
        "value": "os"
      },
      {
        "name": "Pali",
        "value": "pi"
      },
      {
        "name": "Pashto",
        "value": "ps"
      },
      {
        "name": "Persian",
        "value": "fa"
      },
      {
        "name": "Polish",
        "value": "pl"
      },
      {
        "name": "Portuguese",
        "value": "pt"
      },
      {
        "name": "Punjabi",
        "value": "pa"
      },
      {
        "name": "Quechua",
        "value": "qu"
      },
      {
        "name": "Romanian",
        "value": "ro"
      },
      {
        "name": "Romansh",
        "value": "rm"
      },
      {
        "name": "Rundi",
        "value": "rn"
      },
      {
        "name": "Russian",
        "value": "ru"
      },
      {
        "name": "Northern Sami",
        "value": "se"
      },
      {
        "name": "Samoan",
        "value": "sm"
      },
      {
        "name": "Sango",
        "value": "sg"
      },
      {
        "name": "Sanskrit",
        "value": "sa"
      },
      {
        "name": "Sardinian",
        "value": "sc"
      },
      {
        "name": "Serbian",
        "value": "sr"
      },
      {
        "name": "Shona",
        "value": "sn"
      },
      {
        "name": "Sindhi",
        "value": "sd"
      },
      {
        "name": "Sinhala",
        "value": "si"
      },
      {
        "name": "Slovak",
        "value": "sk"
      },
      {
        "name": "Slovenian",
        "value": "sl"
      },
      {
        "name": "Somali",
        "value": "so"
      },
      {
        "name": "Southern Sotho",
        "value": "st"
      },
      {
        "name": "Spanish",
        "value": "es"
      },
      {
        "name": "Sundanese",
        "value": "su"
      },
      {
        "name": "Swahili",
        "value": "sw"
      },
      {
        "name": "Swati",
        "value": "ss"
      },
      {
        "name": "Swedish",
        "value": "sv"
      },
      {
        "name": "Tagalog",
        "value": "tl"
      },
      {
        "name": "Tahitian",
        "value": "ty"
      },
      {
        "name": "Tajik",
        "value": "tg"
      },
      {
        "name": "Tamil",
        "value": "ta"
      },
      {
        "name": "Tatar",
        "value": "tt"
      },
      {
        "name": "Telugu",
        "value": "te"
      },
      {
        "name": "Thai",
        "value": "th"
      },
      {
        "name": "Tibetan",
        "value": "bo"
      },
      {
        "name": "Tigrinya",
        "value": "ti"
      },
      {
        "name": "Tongan",
        "value": "to"
      },
      {
        "name": "Tsonga",
        "value": "ts"
      },
      {
        "name": "Tswana",
        "value": "tn"
      },
      {
        "name": "Turkish",
        "value": "tr"
      },
      {
        "name": "Turkmen",
        "value": "tk"
      },
      {
        "name": "Twi",
        "value": "tw"
      },
      {
        "name": "Uyghur",
        "value": "ug"
      },
      {
        "name": "Ukrainian",
        "value": "uk"
      },
      {
        "name": "Urdu",
        "value": "ur"
      },
      {
        "name": "Uzbek",
        "value": "uz"
      },
      {
        "name": "Venda",
        "value": "ve"
      },
      {
        "name": "Vietnamese",
        "value": "vi"
      },
      {
        "name": "Volapük",
        "value": "vo"
      },
      {
        "name": "Walloon",
        "value": "wa"
      },
      {
        "name": "Welsh",
        "value": "cy"
      },
      {
        "name": "Wolof",
        "value": "wo"
      },
      {
        "name": "Xhosa",
        "value": "xh"
      },
      {
        "name": "Yiddish",
        "value": "yi"
      },
      {
        "name": "Yoruba",
        "value": "yo"
      },
      {
        "name": "Zhuang",
        "value": "za"
      },
      {
        "name": "Zulu",
        "value": "zu"
      }
    ]
  },
  {
    "displayName": "Only verified users",
    "name": "onlyVerifiedUsers",
    "description": "If selected, only returns tweets by users who are verified. Applies to search terms only.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Only Twitter Blue",
    "name": "onlyTwitterBlue",
    "description": "If selected, only returns tweets by users who are Twitter Blue subscribers.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Only image",
    "name": "onlyImage",
    "description": "If selected, only returns tweets that contain images.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Only video",
    "name": "onlyVideo",
    "description": "If selected, only returns tweets that contain videos.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Only quote",
    "name": "onlyQuote",
    "description": "If selected, only returns tweets that are quotes.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "From user",
    "name": "author",
    "description": "Only tweets from this username. Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "In reply to user",
    "name": "inReplyTo",
    "description": "Only replies to this username. Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Mentioning user",
    "name": "mentioning",
    "description": "Only tweets that mention this username. Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Minimum likes",
    "name": "minimumFavorites",
    "description": "Only tweets with at least this many likes. Applies to search terms only.",
    "required": false,
    "default": 0,
    "type": "number",
    "typeOptions": {
      "minValue": 0
    }
  },
  {
    "displayName": "Minimum retweets",
    "name": "minimumRetweets",
    "description": "Only tweets with at least this many retweets. Applies to search terms only.",
    "required": false,
    "default": 0,
    "type": "number",
    "typeOptions": {
      "minValue": 0
    }
  },
  {
    "displayName": "Minimum replies",
    "name": "minimumReplies",
    "description": "Only tweets with at least this many replies. Applies to search terms only.",
    "required": false,
    "default": 0,
    "type": "number",
    "typeOptions": {
      "minValue": 0
    }
  },
  {
    "displayName": "Near location",
    "name": "geotaggedNear",
    "description": "Only tweets sent near this place, for example \"San Francisco\". Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Within radius",
    "name": "withinRadius",
    "description": "Distance for \"Near location\", for example 15km or 10mi. Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Geocode",
    "name": "geocode",
    "description": "Latitude, longitude and radius, for example 37.7764685,-122.4172004,10km. Takes priority over \"Near location\". Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Start date",
    "name": "start",
    "description": "Returns tweets sent after the given date (YYYY-MM-DD). Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string",
    "placeholder": "YYYY-MM-DD"
  },
  {
    "displayName": "End date",
    "name": "end",
    "description": "Returns tweets sent before the given date (YYYY-MM-DD). Applies to search terms only.",
    "required": false,
    "default": "",
    "type": "string",
    "placeholder": "YYYY-MM-DD"
  },
  {
    "displayName": "Only new tweets (monitoring)",
    "name": "onlyNewTweets",
    "description": "The first run returns tweets as usual and remembers them in your account. Later runs return only tweets not returned before. Searches are sorted by Latest in this mode.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Monitor name",
    "name": "monitorName",
    "description": "Optional name. Runs with different names remember tweets separately.",
    "required": false,
    "default": "",
    "type": "string"
  },
  {
    "displayName": "Include Search Terms",
    "name": "includeSearchTerms",
    "description": "If selected, a field will be added to each tweets about the search term that was used to find it.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Custom map function",
    "name": "customMapFunction",
    "description": "Function that takes each tweet as argument and returns the object to save. It runs in an isolated process with plain JavaScript only (no modules, timers, Buffer or import). See the README for the available globals. It is not intended for filtering: if it returns nothing or fails, the original tweet is saved.",
    "required": false,
    "default": "",
    "placeholder": "(object) => { return {...object} }",
    "type": "string",
    "typeOptions": {
      "rows": 5
    }
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];
