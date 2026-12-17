export const manifest = [
  {
    "site": "1688",
    "name": "assets",
    "description": "列出 1688 商品页可提取的图片/视频素材",
    "access": "read",
    "domain": "www.1688.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "input",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "1688 商品 URL 或 offer ID（如 887904326744）"
      }
    ],
    "columns": [
      "offer_id",
      "title",
      "main_count",
      "sku_count",
      "detail_count",
      "video_count"
    ],
    "type": "js",
    "modulePath": "1688/assets.js",
    "sourceFile": "1688/assets.js",
    "navigateBefore": "https://www.1688.com"
  },
  {
    "site": "1688",
    "name": "download",
    "description": "批量下载 1688 商品页可提取的图片和视频素材",
    "access": "read",
    "domain": "www.1688.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "input",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "1688 商品 URL 或 offer ID（如 887904326744）"
      },
      {
        "name": "output",
        "type": "str",
        "default": "./1688-downloads",
        "required": false,
        "help": "输出目录"
      }
    ],
    "columns": [
      "index",
      "type",
      "status",
      "size"
    ],
    "type": "js",
    "modulePath": "1688/download.js",
    "sourceFile": "1688/download.js",
    "navigateBefore": "https://www.1688.com"
  },
  {
    "site": "1688",
    "name": "item",
    "description": "1688 商品详情（公开商品字段、价格阶梯、卖家基础信息）",
    "access": "read",
    "domain": "www.1688.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "input",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "1688 商品 URL 或 offer ID（如 887904326744）"
      }
    ],
    "columns": [
      "offer_id",
      "title",
      "price_text",
      "moq_text",
      "seller_name",
      "origin_place"
    ],
    "type": "js",
    "modulePath": "1688/item.js",
    "sourceFile": "1688/item.js",
    "navigateBefore": false
  },
  {
    "site": "1688",
    "name": "login",
    "description": "Open 1688 login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "1688.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "user_id",
      "name"
    ],
    "type": "js",
    "modulePath": "1688/auth.js",
    "sourceFile": "1688/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "1688",
    "name": "search",
    "description": "1688 商品搜索（结果候选、卖家链接、价格/MOQ/销量文本）",
    "access": "read",
    "domain": "www.1688.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词，如 \"置物架\""
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "结果数量上限（默认 20，最大 100）"
      }
    ],
    "columns": [
      "rank",
      "offer_id",
      "title",
      "item_url",
      "price_text",
      "moq_text",
      "seller_name",
      "member_id",
      "location"
    ],
    "type": "js",
    "modulePath": "1688/search.js",
    "sourceFile": "1688/search.js",
    "navigateBefore": false
  },
  {
    "site": "1688",
    "name": "store",
    "description": "1688 店铺/供应商公开信息（联系方式、主营、入驻年限、公开服务信号）",
    "access": "read",
    "domain": "www.1688.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "input",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "1688 店铺 URL 或 member ID（如 b2b-22154705262941f196）"
      }
    ],
    "columns": [
      "store_name",
      "years_on_platform_text",
      "location",
      "return_rate_text"
    ],
    "type": "js",
    "modulePath": "1688/store.js",
    "sourceFile": "1688/store.js",
    "navigateBefore": false
  },
  {
    "site": "1688",
    "name": "whoami",
    "description": "Show the current logged-in 1688 account",
    "access": "read",
    "domain": "1688.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "user_id",
      "name"
    ],
    "type": "js",
    "modulePath": "1688/auth.js",
    "sourceFile": "1688/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "36kr",
    "name": "article",
    "description": "获取36氪文章正文内容",
    "access": "read",
    "domain": "www.36kr.com",
    "strategy": "ui",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Article ID or full 36kr article URL"
      }
    ],
    "columns": [
      "field",
      "value"
    ],
    "type": "js",
    "modulePath": "36kr/article.js",
    "sourceFile": "36kr/article.js",
    "navigateBefore": true
  },
  {
    "site": "36kr",
    "name": "hot",
    "description": "36氪热榜 — trending articles (renqi/zonghe/shoucang/catalog)",
    "access": "read",
    "domain": "www.36kr.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of items (max 50)"
      },
      {
        "name": "type",
        "type": "string",
        "default": "catalog",
        "required": false,
        "help": "List type: renqi (人气), zonghe (综合), shoucang (收藏), catalog (热门资讯)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "url"
    ],
    "type": "js",
    "modulePath": "36kr/hot.js",
    "sourceFile": "36kr/hot.js"
  },
  {
    "site": "36kr",
    "name": "news",
    "description": "Latest tech/startup news from 36kr (36氪)",
    "access": "read",
    "domain": "www.36kr.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of articles (max 50)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "summary",
      "date",
      "url"
    ],
    "type": "js",
    "modulePath": "36kr/news.js",
    "sourceFile": "36kr/news.js"
  },
  {
    "site": "36kr",
    "name": "search",
    "description": "搜索36氪文章",
    "access": "read",
    "domain": "www.36kr.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search keyword (e.g. \"AI\", \"OpenAI\")"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of results (max 50)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "date",
      "url"
    ],
    "type": "js",
    "modulePath": "36kr/search.js",
    "sourceFile": "36kr/search.js"
  },
  {
    "site": "bbc",
    "name": "news",
    "description": "BBC News headlines (RSS)",
    "access": "read",
    "domain": "www.bbc.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of headlines (max 50)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "description",
      "url"
    ],
    "type": "js",
    "modulePath": "bbc/news.js",
    "sourceFile": "bbc/news.js"
  },
  {
    "site": "bbc",
    "name": "topic",
    "description": "BBC News headlines for a specific section (RSS feed)",
    "access": "read",
    "domain": "www.bbc.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "topic",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Section name (world / business / politics / health / education / science_and_environment / technology / entertainment_and_arts)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Max headlines (1-50)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "description",
      "pubDate",
      "url"
    ],
    "type": "js",
    "modulePath": "bbc/topic.js",
    "sourceFile": "bbc/topic.js"
  },
  {
    "site": "bloomberg",
    "name": "businessweek",
    "description": "Bloomberg Businessweek top stories",
    "access": "read",
    "domain": "www.bloomberg.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of stories to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/businessweek.js",
    "sourceFile": "bloomberg/businessweek.js"
  },
  {
    "site": "bloomberg",
    "name": "crypto",
    "description": "Bloomberg Crypto top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/crypto.js",
    "sourceFile": "bloomberg/crypto.js"
  },
  {
    "site": "bloomberg",
    "name": "economics",
    "description": "Bloomberg Economics top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/economics.js",
    "sourceFile": "bloomberg/economics.js"
  },
  {
    "site": "bloomberg",
    "name": "feeds",
    "description": "List the Bloomberg RSS feed aliases used by the adapter",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [],
    "columns": [
      "name",
      "url"
    ],
    "type": "js",
    "modulePath": "bloomberg/feeds.js",
    "sourceFile": "bloomberg/feeds.js"
  },
  {
    "site": "bloomberg",
    "name": "green",
    "description": "Bloomberg Green (climate & energy) top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/green.js",
    "sourceFile": "bloomberg/green.js"
  },
  {
    "site": "bloomberg",
    "name": "industries",
    "description": "Bloomberg Industries top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/industries.js",
    "sourceFile": "bloomberg/industries.js"
  },
  {
    "site": "bloomberg",
    "name": "main",
    "description": "Bloomberg homepage top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/main.js",
    "sourceFile": "bloomberg/main.js"
  },
  {
    "site": "bloomberg",
    "name": "markets",
    "description": "Bloomberg Markets top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/markets.js",
    "sourceFile": "bloomberg/markets.js"
  },
  {
    "site": "bloomberg",
    "name": "news",
    "description": "Read a Bloomberg story/article page and return title, full content, and media links",
    "access": "read",
    "domain": "www.bloomberg.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "link",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Bloomberg story/article URL or relative Bloomberg path"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks",
      "content"
    ],
    "type": "js",
    "modulePath": "bloomberg/news.js",
    "sourceFile": "bloomberg/news.js",
    "navigateBefore": "https://www.bloomberg.com"
  },
  {
    "site": "bloomberg",
    "name": "opinions",
    "description": "Bloomberg Opinion top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/opinions.js",
    "sourceFile": "bloomberg/opinions.js"
  },
  {
    "site": "bloomberg",
    "name": "politics",
    "description": "Bloomberg Politics top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/politics.js",
    "sourceFile": "bloomberg/politics.js"
  },
  {
    "site": "bloomberg",
    "name": "pursuits",
    "description": "Bloomberg Pursuits (lifestyle) top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/pursuits.js",
    "sourceFile": "bloomberg/pursuits.js"
  },
  {
    "site": "bloomberg",
    "name": "tech",
    "description": "Bloomberg Tech top stories (RSS)",
    "access": "read",
    "domain": "feeds.bloomberg.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Number of feed items to return (max 20)"
      }
    ],
    "columns": [
      "title",
      "summary",
      "link",
      "mediaLinks"
    ],
    "type": "js",
    "modulePath": "bloomberg/tech.js",
    "sourceFile": "bloomberg/tech.js"
  },
  {
    "site": "douyin",
    "name": "activities",
    "description": "官方活动列表",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "activity_id",
      "title",
      "end_time"
    ],
    "type": "js",
    "modulePath": "douyin/activities.js",
    "sourceFile": "douyin/activities.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "collections",
    "description": "合集列表",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": ""
      }
    ],
    "columns": [
      "mix_id",
      "name",
      "item_count"
    ],
    "type": "js",
    "modulePath": "douyin/collections.js",
    "sourceFile": "douyin/collections.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "delete",
    "description": "删除作品（优先使用创作者后台作品管理；找不到时回退到旧删除接口）",
    "access": "write",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "aweme_id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "作品 ID / item_id"
      }
    ],
    "columns": [
      "status"
    ],
    "type": "js",
    "modulePath": "douyin/delete.js",
    "sourceFile": "douyin/delete.js",
    "navigateBefore": "https://creator.douyin.com",
    "siteSession": "persistent"
  },
  {
    "site": "douyin",
    "name": "detail",
    "description": "单条视频全解（短链/链接/ID → 文案、互动数据、作者、下载地址、图文图集）",
    "access": "read",
    "example": "opencli douyin detail \"https://v.douyin.com/xxxx/\" -f yaml",
    "domain": "www.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "target",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "分享短链 / 视频链接 / 纯数字 ID"
      }
    ],
    "columns": [
      "aweme_id",
      "desc",
      "author",
      "author_sec_uid",
      "digg",
      "comment",
      "collect",
      "share",
      "created",
      "duration_s",
      "music",
      "play_url",
      "cover",
      "images",
      "share_url"
    ],
    "type": "js",
    "modulePath": "douyin/detail.js",
    "sourceFile": "douyin/detail.js",
    "navigateBefore": "https://www.douyin.com"
  },
  {
    "site": "douyin",
    "name": "draft",
    "description": "上传视频并保存为草稿",
    "access": "write",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "video",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "视频文件路径"
      },
      {
        "name": "title",
        "type": "str",
        "required": true,
        "help": "视频标题（≤30字）"
      },
      {
        "name": "caption",
        "type": "str",
        "default": "",
        "required": false,
        "help": "正文内容（≤1000字，支持 #话题）"
      },
      {
        "name": "cover",
        "type": "str",
        "default": "",
        "required": false,
        "help": "封面图片路径"
      },
      {
        "name": "visibility",
        "type": "str",
        "default": "public",
        "required": false,
        "help": "",
        "choices": [
          "public",
          "friends",
          "private"
        ]
      }
    ],
    "columns": [
      "status",
      "draft_id"
    ],
    "type": "js",
    "modulePath": "douyin/draft.js",
    "sourceFile": "douyin/draft.js",
    "navigateBefore": false
  },
  {
    "site": "douyin",
    "name": "drafts",
    "description": "获取草稿列表",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": ""
      }
    ],
    "columns": [
      "aweme_id",
      "title",
      "create_time"
    ],
    "type": "js",
    "modulePath": "douyin/drafts.js",
    "sourceFile": "douyin/drafts.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "hashtag",
    "description": "话题搜索 / AI推荐 / 热点词",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "action",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "search=关键词搜索 (--keyword 必填), suggest=AI推荐 (--cover 必填), hot=热点词 (--keyword 可选)",
        "choices": [
          "search",
          "suggest",
          "hot"
        ]
      },
      {
        "name": "keyword",
        "type": "str",
        "default": "",
        "required": false,
        "help": "搜索关键词. search 必填; hot 可选; suggest 不使用 (传 --cover)"
      },
      {
        "name": "cover",
        "type": "str",
        "default": "",
        "required": false,
        "help": "封面 URI (cover_uri). suggest 必填; 其它 action 不使用"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": ""
      }
    ],
    "columns": [
      "name",
      "id",
      "view_count"
    ],
    "type": "js",
    "modulePath": "douyin/hashtag.js",
    "sourceFile": "douyin/hashtag.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "location",
    "description": "地理位置 POI 搜索",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "地名关键词"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": ""
      }
    ],
    "columns": [
      "poi_id",
      "name",
      "address",
      "city"
    ],
    "type": "js",
    "modulePath": "douyin/location.js",
    "sourceFile": "douyin/location.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "login",
    "description": "Open douyin login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "id",
      "username",
      "followers"
    ],
    "type": "js",
    "modulePath": "douyin/auth.js",
    "sourceFile": "douyin/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "douyin",
    "name": "profile",
    "description": "获取账号信息",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "uid",
      "nickname",
      "follower_count",
      "following_count",
      "aweme_count"
    ],
    "type": "js",
    "modulePath": "douyin/profile.js",
    "sourceFile": "douyin/profile.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "publish",
    "description": "定时发布视频到抖音（必须设置 2h ~ 14天后的发布时间）",
    "access": "write",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "video",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "视频文件路径"
      },
      {
        "name": "title",
        "type": "str",
        "required": true,
        "help": "视频标题（≤30字）"
      },
      {
        "name": "schedule",
        "type": "str",
        "required": true,
        "help": "定时发布时间（ISO8601 或 Unix 秒，2h ~ 14天后）"
      },
      {
        "name": "caption",
        "type": "str",
        "default": "",
        "required": false,
        "help": "正文内容（≤1000字，支持 #话题）"
      },
      {
        "name": "cover",
        "type": "str",
        "default": "",
        "required": false,
        "help": "封面图片路径（不提供时使用视频截帧）"
      },
      {
        "name": "visibility",
        "type": "str",
        "default": "public",
        "required": false,
        "help": "",
        "choices": [
          "public",
          "friends",
          "private"
        ]
      },
      {
        "name": "allow_download",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "允许下载"
      },
      {
        "name": "collection",
        "type": "str",
        "default": "",
        "required": false,
        "help": "合集 ID"
      },
      {
        "name": "activity",
        "type": "str",
        "default": "",
        "required": false,
        "help": "活动 ID"
      },
      {
        "name": "poi_id",
        "type": "str",
        "default": "",
        "required": false,
        "help": "地理位置 ID"
      },
      {
        "name": "poi_name",
        "type": "str",
        "default": "",
        "required": false,
        "help": "地理位置名称"
      },
      {
        "name": "hotspot",
        "type": "str",
        "default": "",
        "required": false,
        "help": "关联热点词"
      },
      {
        "name": "no_safety_check",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "跳过内容安全检测"
      },
      {
        "name": "sync_toutiao",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "同步发布到头条"
      }
    ],
    "columns": [
      "status",
      "aweme_id",
      "url",
      "publish_time"
    ],
    "type": "js",
    "modulePath": "douyin/publish.js",
    "sourceFile": "douyin/publish.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "search",
    "description": "关键词搜索抖音视频",
    "access": "read",
    "domain": "www.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "结果数量 (1-30)"
      }
    ],
    "columns": [
      "rank",
      "desc",
      "author",
      "url",
      "plays",
      "likes",
      "comments",
      "shares"
    ],
    "type": "js",
    "modulePath": "douyin/search.js",
    "sourceFile": "douyin/search.js",
    "navigateBefore": "https://www.douyin.com"
  },
  {
    "site": "douyin",
    "name": "stats",
    "description": "获取单个作品的创作者中心深层指标",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "aweme_id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "抖音作品 ID（aweme_id，可从作品 URL 末尾获取）"
      }
    ],
    "columns": [
      "metric",
      "value"
    ],
    "type": "js",
    "modulePath": "douyin/stats.js",
    "sourceFile": "douyin/stats.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "update",
    "description": "更新视频信息",
    "access": "write",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "aweme_id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "抖音作品 ID（aweme_id，可从作品 URL 末尾获取）"
      },
      {
        "name": "reschedule",
        "type": "str",
        "default": "",
        "required": false,
        "help": "新的发布时间（ISO8601 或 Unix 秒）"
      },
      {
        "name": "caption",
        "type": "str",
        "default": "",
        "required": false,
        "help": "新的正文内容"
      }
    ],
    "columns": [
      "status"
    ],
    "type": "js",
    "modulePath": "douyin/update.js",
    "sourceFile": "douyin/update.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "user-videos",
    "description": "获取指定用户的视频列表（含下载地址和热门评论）",
    "access": "read",
    "domain": "www.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "sec_uid",
        "type": "string",
        "required": true,
        "positional": true,
        "help": "用户 sec_uid（个人主页 URL 末尾部分，也可直接传整条主页 URL）"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "获取数量（最大 20）"
      },
      {
        "name": "with_comments",
        "type": "bool",
        "default": true,
        "required": false,
        "help": "包含热门评论（默认: true）"
      },
      {
        "name": "comment_limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "每个视频获取多少条评论（最大 10）"
      }
    ],
    "columns": [
      "index",
      "aweme_id",
      "title",
      "duration",
      "digg_count",
      "play_url",
      "top_comments"
    ],
    "type": "js",
    "modulePath": "douyin/user-videos.js",
    "sourceFile": "douyin/user-videos.js",
    "navigateBefore": "https://www.douyin.com"
  },
  {
    "site": "douyin",
    "name": "videos",
    "description": "获取作品列表",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "最多返回多少个作品（跨页自动收集）"
      },
      {
        "name": "status",
        "type": "str",
        "default": "all",
        "required": false,
        "help": "",
        "choices": [
          "all",
          "published",
          "reviewing",
          "scheduled"
        ]
      }
    ],
    "columns": [
      "aweme_id",
      "title",
      "status",
      "play_count",
      "digg_count",
      "comment_count",
      "collect_count",
      "share_count",
      "duration",
      "create_time"
    ],
    "type": "js",
    "modulePath": "douyin/videos.js",
    "sourceFile": "douyin/videos.js",
    "navigateBefore": "https://creator.douyin.com"
  },
  {
    "site": "douyin",
    "name": "whoami",
    "description": "Show the current logged-in douyin account",
    "access": "read",
    "domain": "creator.douyin.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "id",
      "username",
      "followers"
    ],
    "type": "js",
    "modulePath": "douyin/auth.js",
    "sourceFile": "douyin/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "duckduckgo",
    "name": "search",
    "description": "Search DuckDuckGo",
    "access": "read",
    "domain": "html.duckduckgo.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "keyword",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search query"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "Number of results per page (1-10). For multi-page, use --offset"
      },
      {
        "name": "offset",
        "type": "int",
        "default": 0,
        "required": false,
        "help": "Result offset for pagination (0, 10, 20...). Uses XHR POST internally"
      },
      {
        "name": "region",
        "type": "str",
        "required": false,
        "help": "Region code (e.g. jp-jp, us-en, cn-zh). Default: all regions"
      },
      {
        "name": "time",
        "type": "str",
        "required": false,
        "help": "Time range: d (day), w (week), m (month), y (year)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "url",
      "snippet",
      "displayUrl",
      "icon",
      "resultType"
    ],
    "type": "js",
    "modulePath": "duckduckgo/search.js",
    "sourceFile": "duckduckgo/search.js"
  },
  {
    "site": "duckduckgo",
    "name": "suggest",
    "description": "DuckDuckGo search suggestions",
    "access": "read",
    "domain": "duckduckgo.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "keyword",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search query prefix"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 8,
        "required": false,
        "help": "Max number of suggestions"
      }
    ],
    "columns": [
      "phrase"
    ],
    "type": "js",
    "modulePath": "duckduckgo/suggest.js",
    "sourceFile": "duckduckgo/suggest.js"
  },
  {
    "site": "google",
    "name": "images",
    "description": "Search Google Images for photos and image results",
    "access": "read",
    "domain": "google.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "keyword",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Image search query"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of image results (1-100)"
      },
      {
        "name": "lang",
        "type": "str",
        "default": "en",
        "required": false,
        "help": "Language short code (e.g. en, zh)"
      },
      {
        "name": "resolve",
        "type": "bool",
        "default": true,
        "required": false,
        "help": "Click image previews to resolve original imgurl values"
      }
    ],
    "columns": [
      "rank",
      "title",
      "imageUrl",
      "thumbnailUrl",
      "sourceUrl",
      "source",
      "width",
      "height"
    ],
    "type": "js",
    "modulePath": "google/images.js",
    "sourceFile": "google/images.js",
    "navigateBefore": false
  },
  {
    "site": "google",
    "name": "news",
    "description": "Get Google News headlines",
    "access": "read",
    "domain": "google.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "keyword",
        "type": "str",
        "required": false,
        "positional": true,
        "help": "Search query (omit for top stories)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "Number of results"
      },
      {
        "name": "lang",
        "type": "str",
        "default": "en",
        "required": false,
        "help": "Language short code (e.g. en, zh)"
      },
      {
        "name": "region",
        "type": "str",
        "default": "US",
        "required": false,
        "help": "Region code (e.g. US, CN)"
      }
    ],
    "columns": [
      "title",
      "source",
      "date",
      "url"
    ],
    "type": "js",
    "modulePath": "google/news.js",
    "sourceFile": "google/news.js"
  },
  {
    "site": "google",
    "name": "search",
    "description": "Search Google",
    "access": "read",
    "domain": "google.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "keyword",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search query"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "Number of results (1-100)"
      },
      {
        "name": "lang",
        "type": "str",
        "default": "en",
        "required": false,
        "help": "Language short code (e.g. en, zh)"
      },
      {
        "name": "tbs",
        "type": "str",
        "required": false,
        "valueRequired": true,
        "help": "Time range filter: d (past day), w (past week), m (past month), y (past year)",
        "choices": [
          "d",
          "w",
          "m",
          "y"
        ]
      }
    ],
    "columns": [
      "type",
      "title",
      "url",
      "date",
      "snippet"
    ],
    "type": "js",
    "modulePath": "google/search.js",
    "sourceFile": "google/search.js"
  },
  {
    "site": "google",
    "name": "suggest",
    "description": "Get Google search suggestions",
    "access": "read",
    "domain": "google.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "keyword",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search query"
      },
      {
        "name": "lang",
        "type": "str",
        "default": "zh-CN",
        "required": false,
        "help": "Language code"
      }
    ],
    "columns": [
      "suggestion"
    ],
    "type": "js",
    "modulePath": "google/suggest.js",
    "sourceFile": "google/suggest.js"
  },
  {
    "site": "google",
    "name": "trends",
    "description": "Get Google Trends daily trending searches",
    "access": "read",
    "domain": "google.com",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "region",
        "type": "str",
        "default": "US",
        "required": false,
        "help": "Region code (e.g. US, CN, JP)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of results"
      }
    ],
    "columns": [
      "title",
      "traffic",
      "date"
    ],
    "type": "js",
    "modulePath": "google/trends.js",
    "sourceFile": "google/trends.js"
  },
  {
    "site": "google-scholar",
    "name": "cite",
    "description": "Get citation for a Google Scholar paper",
    "access": "read",
    "domain": "scholar.google.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Paper title to search for"
      },
      {
        "name": "style",
        "type": "str",
        "default": "bibtex",
        "required": false,
        "help": "Citation format",
        "choices": [
          "bibtex",
          "endnote",
          "refman",
          "refworks"
        ]
      },
      {
        "name": "index",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "Which search result to cite (1-based)"
      }
    ],
    "columns": [
      "title",
      "format",
      "citation"
    ],
    "type": "js",
    "modulePath": "google-scholar/cite.js",
    "sourceFile": "google-scholar/cite.js"
  },
  {
    "site": "google-scholar",
    "name": "profile",
    "description": "View a Google Scholar author profile",
    "access": "read",
    "domain": "scholar.google.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "author",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Author name or Scholar user ID (e.g. JicYPdAAAAAJ)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "Max papers to show (max 20)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "cited",
      "year"
    ],
    "type": "js",
    "modulePath": "google-scholar/profile.js",
    "sourceFile": "google-scholar/profile.js"
  },
  {
    "site": "google-scholar",
    "name": "search",
    "description": "Google Scholar 学术搜索",
    "access": "read",
    "domain": "scholar.google.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "返回结果数量 (max 20)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "authors",
      "source",
      "year",
      "cited",
      "url"
    ],
    "type": "js",
    "modulePath": "google-scholar/search.js",
    "sourceFile": "google-scholar/search.js"
  },
  {
    "site": "jd",
    "name": "add-cart",
    "description": "京东加入购物车",
    "access": "write",
    "domain": "item.jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "sku",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 SKU ID"
      },
      {
        "name": "num",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "数量"
      },
      {
        "name": "dry-run",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "仅预览，不实际加入购物车"
      }
    ],
    "columns": [
      "status",
      "title",
      "price",
      "sku"
    ],
    "type": "js",
    "modulePath": "jd/add-cart.js",
    "sourceFile": "jd/add-cart.js",
    "navigateBefore": false
  },
  {
    "site": "jd",
    "name": "cart",
    "description": "查看京东购物车",
    "access": "read",
    "domain": "cart.jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "index",
      "title",
      "price",
      "quantity",
      "sku"
    ],
    "type": "js",
    "modulePath": "jd/cart.js",
    "sourceFile": "jd/cart.js",
    "navigateBefore": false
  },
  {
    "site": "jd",
    "name": "detail",
    "description": "京东商品详情",
    "access": "read",
    "domain": "item.jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "sku",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 SKU ID"
      }
    ],
    "columns": [
      "field",
      "value"
    ],
    "type": "js",
    "modulePath": "jd/detail.js",
    "sourceFile": "jd/detail.js",
    "navigateBefore": false
  },
  {
    "site": "jd",
    "name": "item",
    "description": "京东商品详情（价格、店铺、规格参数、主图、详情图）",
    "access": "read",
    "domain": "item.jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "sku",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 SKU ID（如 100291143898）"
      },
      {
        "name": "images",
        "type": "int",
        "default": 200,
        "required": false,
        "help": "图片数量上限（默认200）"
      }
    ],
    "columns": [
      "title",
      "price",
      "shop",
      "specs",
      "mainImages",
      "detailImages",
      "totalImages",
      "pageState"
    ],
    "type": "js",
    "modulePath": "jd/item.js",
    "sourceFile": "jd/item.js",
    "navigateBefore": "https://item.jd.com"
  },
  {
    "site": "jd",
    "name": "login",
    "description": "Open jd login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "pin",
      "nickname"
    ],
    "type": "js",
    "modulePath": "jd/auth.js",
    "sourceFile": "jd/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "jd",
    "name": "reviews",
    "description": "京东商品评价",
    "access": "read",
    "domain": "item.jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "sku",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 SKU ID"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "返回评价数量 (max 20)"
      }
    ],
    "columns": [
      "rank",
      "user",
      "content",
      "date"
    ],
    "type": "js",
    "modulePath": "jd/reviews.js",
    "sourceFile": "jd/reviews.js",
    "navigateBefore": false
  },
  {
    "site": "jd",
    "name": "search",
    "description": "京东商品搜索",
    "access": "read",
    "domain": "search.jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "返回结果数量 (max 30)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "price",
      "shop",
      "sku",
      "url"
    ],
    "type": "js",
    "modulePath": "jd/search.js",
    "sourceFile": "jd/search.js",
    "navigateBefore": false
  },
  {
    "site": "jd",
    "name": "whoami",
    "description": "Show the current logged-in jd account",
    "access": "read",
    "domain": "jd.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "pin",
      "nickname"
    ],
    "type": "js",
    "modulePath": "jd/auth.js",
    "sourceFile": "jd/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "ohpm",
    "name": "dependents",
    "description": "List packages that depend on an OHPM package",
    "access": "read",
    "domain": "ohpm.openharmony.cn",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "name",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "OHPM package name (e.g. \"@ohos/axios\")"
      },
      {
        "name": "version",
        "type": "string",
        "required": false,
        "help": "Package version; omit for latest"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Max dependents (1-50)"
      }
    ],
    "columns": [
      "rank",
      "name",
      "version",
      "dependent",
      "total",
      "truncated",
      "url"
    ],
    "type": "js",
    "modulePath": "ohpm/dependents.js",
    "sourceFile": "ohpm/dependents.js"
  },
  {
    "site": "ohpm",
    "name": "keywords",
    "description": "List hot OHPM search keywords",
    "access": "read",
    "domain": "ohpm.openharmony.cn",
    "strategy": "public",
    "browser": false,
    "args": [],
    "columns": [
      "rank",
      "keyword"
    ],
    "type": "js",
    "modulePath": "ohpm/keywords.js",
    "sourceFile": "ohpm/keywords.js"
  },
  {
    "site": "ohpm",
    "name": "package",
    "description": "Single OHPM package metadata (version, downloads, license, repository)",
    "access": "read",
    "domain": "ohpm.openharmony.cn",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "name",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "OHPM package name (e.g. \"@ohos/axios\")"
      },
      {
        "name": "version",
        "type": "string",
        "required": false,
        "help": "Package version; omit for latest"
      }
    ],
    "columns": [
      "name",
      "version",
      "description",
      "license",
      "downloads",
      "likes",
      "points",
      "popularity",
      "file_size",
      "file_count",
      "repository",
      "keywords",
      "publisher",
      "org",
      "dependencies",
      "dev_dependencies",
      "dependents",
      "versions",
      "published",
      "url"
    ],
    "type": "js",
    "modulePath": "ohpm/package.js",
    "sourceFile": "ohpm/package.js"
  },
  {
    "site": "ohpm",
    "name": "search",
    "description": "Search OpenHarmony OHPM third-party packages by keyword",
    "access": "read",
    "domain": "ohpm.openharmony.cn",
    "strategy": "public",
    "browser": false,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Package keyword (e.g. \"axios\", \"json\")"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Max results (1-50)"
      },
      {
        "name": "sort",
        "type": "string",
        "default": "relevancy",
        "required": false,
        "help": "Sort: relevancy, likes, latest"
      }
    ],
    "columns": [
      "rank",
      "name",
      "latest_version",
      "description",
      "license",
      "keywords",
      "likes",
      "points",
      "popularity",
      "publisher",
      "org",
      "published",
      "url"
    ],
    "type": "js",
    "modulePath": "ohpm/search.js",
    "sourceFile": "ohpm/search.js"
  },
  {
    "site": "pinduoduo",
    "name": "search",
    "description": "拼多多商品搜索（H5 首屏，需要登录态）",
    "access": "read",
    "domain": "mobile.yangkeduo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "返回条数 (1-20，首屏上限)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "price",
      "price_label",
      "group_price",
      "sales",
      "tags",
      "goods_id",
      "url"
    ],
    "type": "js",
    "modulePath": "pinduoduo/search.js",
    "sourceFile": "pinduoduo/search.js",
    "navigateBefore": false
  },
  {
    "site": "proton",
    "name": "inbox",
    "description": "List sender-filtered inbox metadata via API; optionally read the newest message for a code",
    "access": "read",
    "example": "opencli proton inbox --from ifood --read-code -f json",
    "domain": "mail.proton.me",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "from",
        "type": "str",
        "required": false,
        "help": "Case-insensitive substring of the sender name or address"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Maximum matching messages (1..100)"
      },
      {
        "name": "since",
        "type": "int",
        "default": 0,
        "required": false,
        "help": "Only messages at or after this Unix timestamp (seconds)"
      },
      {
        "name": "read-code",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "Open the newest match and extract a code; may mark that message read"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 30,
        "required": false,
        "help": "Seconds to wait for selected message decryption (1..900)"
      }
    ],
    "columns": [
      "id",
      "sender",
      "subject",
      "time",
      "code"
    ],
    "type": "js",
    "modulePath": "proton/inbox.js",
    "sourceFile": "proton/inbox.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "proton",
    "name": "login",
    "description": "Open proton login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "mail.proton.me",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "id",
      "username",
      "email"
    ],
    "type": "js",
    "modulePath": "proton/login.js",
    "sourceFile": "proton/login.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "proton",
    "name": "whoami",
    "description": "Show the Proton account verified by the authenticated Mail API",
    "access": "read",
    "domain": "mail.proton.me",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "id",
      "username",
      "email"
    ],
    "type": "js",
    "modulePath": "proton/whoami.js",
    "sourceFile": "proton/whoami.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "reuters",
    "name": "article-detail",
    "description": "Reuters 路透社文章详情：标题/作者/正文文本",
    "access": "read",
    "domain": "www.reuters.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "url",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Reuters article URL (must be on reuters.com)"
      }
    ],
    "columns": [
      "title",
      "date",
      "section",
      "section_path",
      "authors",
      "description",
      "word_count",
      "url",
      "body"
    ],
    "type": "js",
    "modulePath": "reuters/article-detail.js",
    "sourceFile": "reuters/article-detail.js",
    "navigateBefore": "https://www.reuters.com"
  },
  {
    "site": "reuters",
    "name": "login",
    "description": "Open reuters login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "reuters.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "user_id",
      "subscribed"
    ],
    "type": "js",
    "modulePath": "reuters/auth.js",
    "sourceFile": "reuters/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "reuters",
    "name": "search",
    "description": "Reuters 路透社新闻搜索",
    "access": "read",
    "domain": "www.reuters.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search query"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "Number of results (1-40)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "date",
      "section",
      "section_path",
      "authors",
      "url"
    ],
    "type": "js",
    "modulePath": "reuters/search.js",
    "sourceFile": "reuters/search.js",
    "navigateBefore": "https://www.reuters.com"
  },
  {
    "site": "reuters",
    "name": "whoami",
    "description": "Show the current logged-in reuters account",
    "access": "read",
    "domain": "reuters.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "user_id",
      "subscribed"
    ],
    "type": "js",
    "modulePath": "reuters/auth.js",
    "sourceFile": "reuters/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "taobao",
    "name": "add-cart",
    "description": "淘宝加入购物车",
    "access": "write",
    "domain": "item.taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 ID"
      },
      {
        "name": "spec",
        "type": "str",
        "required": false,
        "help": "规格关键词（如 \"180度\" \"红色 XL\"），多个规格用空格分隔，模糊匹配"
      },
      {
        "name": "dry-run",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "仅预览，不实际加入购物车"
      }
    ],
    "columns": [
      "status",
      "title",
      "price",
      "selected_spec",
      "item_id"
    ],
    "type": "js",
    "modulePath": "taobao/add-cart.js",
    "sourceFile": "taobao/add-cart.js",
    "navigateBefore": false
  },
  {
    "site": "taobao",
    "name": "cart",
    "description": "查看淘宝购物车",
    "access": "read",
    "domain": "cart.taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "返回数量 (max 50)"
      }
    ],
    "columns": [
      "index",
      "title",
      "price",
      "spec",
      "shop"
    ],
    "type": "js",
    "modulePath": "taobao/cart.js",
    "sourceFile": "taobao/cart.js",
    "navigateBefore": false
  },
  {
    "site": "taobao",
    "name": "detail",
    "description": "淘宝商品详情",
    "access": "read",
    "domain": "item.taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 ID"
      }
    ],
    "columns": [
      "field",
      "value"
    ],
    "type": "js",
    "modulePath": "taobao/detail.js",
    "sourceFile": "taobao/detail.js",
    "navigateBefore": false
  },
  {
    "site": "taobao",
    "name": "login",
    "description": "Open taobao login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "user_id",
      "nickname"
    ],
    "type": "js",
    "modulePath": "taobao/auth.js",
    "sourceFile": "taobao/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "taobao",
    "name": "reviews",
    "description": "淘宝商品评价",
    "access": "read",
    "domain": "item.taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 ID"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "返回评价数量 (max 20)"
      }
    ],
    "columns": [
      "rank",
      "user",
      "content",
      "date",
      "spec"
    ],
    "type": "js",
    "modulePath": "taobao/reviews.js",
    "sourceFile": "taobao/reviews.js",
    "navigateBefore": false
  },
  {
    "site": "taobao",
    "name": "search",
    "description": "淘宝商品搜索",
    "access": "read",
    "domain": "s.taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词"
      },
      {
        "name": "sort",
        "type": "str",
        "default": "default",
        "required": false,
        "help": "排序 (default/sale销量/price价格)",
        "choices": [
          "default",
          "sale",
          "price"
        ]
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "返回结果数量 (max 40)"
      }
    ],
    "columns": [
      "rank",
      "title",
      "price",
      "sales",
      "shop",
      "location",
      "item_id",
      "url"
    ],
    "type": "js",
    "modulePath": "taobao/search.js",
    "sourceFile": "taobao/search.js",
    "navigateBefore": false
  },
  {
    "site": "taobao",
    "name": "sku",
    "description": "淘宝商品规格、价格与库存",
    "access": "read",
    "domain": "item.taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品 ID"
      }
    ],
    "columns": [
      "item_id",
      "sku_id",
      "spec",
      "price",
      "sub_price",
      "stock",
      "saleable"
    ],
    "type": "js",
    "modulePath": "taobao/sku.js",
    "sourceFile": "taobao/sku.js",
    "navigateBefore": false
  },
  {
    "site": "taobao",
    "name": "whoami",
    "description": "Show the current logged-in taobao account",
    "access": "read",
    "domain": "taobao.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "user_id",
      "nickname"
    ],
    "type": "js",
    "modulePath": "taobao/auth.js",
    "sourceFile": "taobao/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "twitter",
    "name": "list-members",
    "description": "List the member accounts of a Twitter/X list",
    "access": "read",
    "domain": "x.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "listId",
        "type": "string",
        "required": true,
        "positional": true,
        "help": "Numeric ID of a Twitter/X list (e.g. from `opencli twitter lists`)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 100,
        "required": false,
        "help": "Maximum number of members to return (default 100). Must be a positive integer."
      }
    ],
    "columns": [
      "screen_name",
      "name",
      "bio",
      "followers",
      "verified",
      "user_id"
    ],
    "type": "js",
    "modulePath": "twitter/list-members.js",
    "sourceFile": "twitter/list-members.js",
    "navigateBefore": "https://x.com"
  },
  {
    "site": "twitter",
    "name": "post-thread",
    "description": "Publish one thread by replying to each verified post in order",
    "access": "write",
    "domain": "x.com",
    "strategy": "ui",
    "browser": true,
    "args": [
      {
        "name": "text",
        "type": "string",
        "required": false,
        "positional": true,
        "help": "Separate posts with a line containing only \"---\". Blank lines stay inside a post."
      },
      {
        "name": "file",
        "type": "string",
        "required": false,
        "help": "UTF-8 thread file instead of text"
      },
      {
        "name": "dry-run",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "Show the ordered segments without opening the composer or posting"
      },
      {
        "name": "delay",
        "type": "int",
        "default": 3000,
        "required": false,
        "help": "Milliseconds between confirmed posts (0 to 60000)"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 600,
        "required": false,
        "help": "Total thread budget in seconds"
      }
    ],
    "columns": [
      "status",
      "index",
      "id",
      "url",
      "text"
    ],
    "type": "js",
    "modulePath": "twitter/post-thread.js",
    "sourceFile": "twitter/post-thread.js",
    "navigateBefore": false
  },
  {
    "site": "wechat-channels",
    "name": "login",
    "description": "Open wechat-channels login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "channels.weixin.qq.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "user_id",
      "name"
    ],
    "type": "js",
    "modulePath": "wechat-channels/auth.js",
    "sourceFile": "wechat-channels/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "wechat-channels",
    "name": "publish",
    "description": "发布视频到视频号",
    "access": "write",
    "domain": "channels.weixin.qq.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "video",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "视频文件路径 (.mp4/.mov/.avi/.webm)"
      },
      {
        "name": "title",
        "type": "str",
        "required": false,
        "help": "短标题（建议 6-16 字）"
      },
      {
        "name": "caption",
        "type": "str",
        "required": false,
        "help": "描述内容，支持直接写 #话题（如：日常生活 #搞笑 #生活）"
      },
      {
        "name": "schedule",
        "type": "str",
        "required": false,
        "help": "定时发布时间（ISO8601 或 Unix 秒，如 \"2026-05-20 10:00\"）"
      },
      {
        "name": "draft",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "保存为草稿"
      },
      {
        "name": "manual",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "填完所有字段后不自动发布，由用户手动点击发表（务必同时传 --site-session persistent，否则表单页约 30 秒后会被重置为空白页）"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 600,
        "required": false,
        "help": "命令整体超时秒数（含登录等待 + 上传转码，默认 600）"
      }
    ],
    "columns": [
      "status",
      "title",
      "detail"
    ],
    "type": "js",
    "modulePath": "wechat-channels/publish.js",
    "sourceFile": "wechat-channels/publish.js",
    "navigateBefore": false
  },
  {
    "site": "wechat-channels",
    "name": "whoami",
    "description": "Show the current logged-in wechat-channels account",
    "access": "read",
    "domain": "channels.weixin.qq.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "user_id",
      "name"
    ],
    "type": "js",
    "modulePath": "wechat-channels/auth.js",
    "sourceFile": "wechat-channels/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "weibo",
    "name": "comments",
    "description": "Get comments on a Weibo post",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Post ID (numeric idstr)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of comments (max 50)"
      }
    ],
    "columns": [
      "rank",
      "author",
      "text",
      "likes",
      "replies",
      "time"
    ],
    "type": "js",
    "modulePath": "weibo/comments.js",
    "sourceFile": "weibo/comments.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "delete",
    "description": "Delete one of my Weibo posts by id",
    "access": "write",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Post ID (numeric idstr or mblogid from URL / weibo me / weibo post output)"
      }
    ],
    "columns": [
      "status",
      "id",
      "mblogid"
    ],
    "type": "js",
    "modulePath": "weibo/delete.js",
    "sourceFile": "weibo/delete.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "favorites",
    "description": "我的微博收藏列表",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "数量（最多50）"
      }
    ],
    "columns": [
      "author",
      "text",
      "time",
      "source",
      "likes",
      "comments",
      "reposts",
      "url"
    ],
    "type": "js",
    "modulePath": "weibo/favorites.js",
    "sourceFile": "weibo/favorites.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "feed",
    "description": "Fetch Weibo timeline (for-you or following)",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "type",
        "type": "str",
        "default": "for-you",
        "required": false,
        "help": "Timeline type: for-you (algorithmic) or following (chronological)",
        "choices": [
          "for-you",
          "following"
        ]
      },
      {
        "name": "limit",
        "type": "int",
        "default": 15,
        "required": false,
        "help": "Number of posts (max 50)"
      }
    ],
    "columns": [
      "id",
      "author",
      "text",
      "reposts",
      "comments",
      "likes",
      "time",
      "url"
    ],
    "type": "js",
    "modulePath": "weibo/feed.js",
    "sourceFile": "weibo/feed.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "hot",
    "description": "微博热搜",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 30,
        "required": false,
        "help": "Number of items (max 50)"
      }
    ],
    "columns": [
      "rank",
      "word",
      "hot_value",
      "category",
      "label",
      "url"
    ],
    "type": "js",
    "modulePath": "weibo/hot.js",
    "sourceFile": "weibo/hot.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "login",
    "description": "Open weibo login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "user_id",
      "screen_name",
      "profile_url"
    ],
    "type": "js",
    "modulePath": "weibo/auth.js",
    "sourceFile": "weibo/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "weibo",
    "name": "me",
    "description": "My Weibo profile info",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "screen_name",
      "uid",
      "followers",
      "following",
      "statuses",
      "verified",
      "location"
    ],
    "type": "js",
    "modulePath": "weibo/me.js",
    "sourceFile": "weibo/me.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "post",
    "description": "Get a single Weibo post",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Post ID (numeric idstr or mblogid from URL)"
      }
    ],
    "columns": [
      "field",
      "value"
    ],
    "type": "js",
    "modulePath": "weibo/post.js",
    "sourceFile": "weibo/post.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "publish",
    "description": "Publish a new Weibo post immediately",
    "access": "write",
    "domain": "weibo.com",
    "strategy": "ui",
    "browser": true,
    "args": [
      {
        "name": "text",
        "type": "string",
        "required": true,
        "positional": true,
        "help": "Weibo text content (max 2000 chars)"
      },
      {
        "name": "images",
        "type": "string",
        "required": false,
        "help": "Image paths, comma-separated, max 9 (jpg/png/gif/webp)"
      }
    ],
    "columns": [
      "status",
      "message",
      "text"
    ],
    "type": "js",
    "modulePath": "weibo/publish.js",
    "sourceFile": "weibo/publish.js",
    "navigateBefore": true
  },
  {
    "site": "weibo",
    "name": "search",
    "description": "搜索微博",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "keyword",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search keyword"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "Number of results (max 50)"
      }
    ],
    "columns": [
      "rank",
      "id",
      "title",
      "author",
      "time",
      "url"
    ],
    "type": "js",
    "modulePath": "weibo/search.js",
    "sourceFile": "weibo/search.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "user",
    "description": "Get Weibo user profile",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "User ID (numeric uid) or screen name"
      }
    ],
    "columns": [
      "screen_name",
      "uid",
      "followers",
      "following",
      "statuses",
      "verified",
      "description",
      "location",
      "url"
    ],
    "type": "js",
    "modulePath": "weibo/user.js",
    "sourceFile": "weibo/user.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "user-posts",
    "description": "List Weibo posts from a user, optionally filtered by date range",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "User ID (numeric uid) or screen name"
      },
      {
        "name": "start",
        "type": "str",
        "required": false,
        "help": "Start date in Asia/Shanghai (YYYY-MM-DD)"
      },
      {
        "name": "end",
        "type": "str",
        "required": false,
        "help": "End date in Asia/Shanghai (YYYY-MM-DD)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of posts (1-100)"
      },
      {
        "name": "include-retweets",
        "type": "boolean",
        "default": false,
        "required": false,
        "help": "Include retweets"
      }
    ],
    "columns": [
      "rank",
      "id",
      "mblogid",
      "author",
      "uid",
      "text",
      "time",
      "reposts",
      "comments",
      "likes",
      "pic_count",
      "url"
    ],
    "type": "js",
    "modulePath": "weibo/user-posts.js",
    "sourceFile": "weibo/user-posts.js",
    "navigateBefore": "https://weibo.com"
  },
  {
    "site": "weibo",
    "name": "whoami",
    "description": "Show the current logged-in weibo account",
    "access": "read",
    "domain": "weibo.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "user_id",
      "screen_name",
      "profile_url"
    ],
    "type": "js",
    "modulePath": "weibo/auth.js",
    "sourceFile": "weibo/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "weixin",
    "name": "create-draft",
    "description": "创建微信公众号图文草稿",
    "access": "write",
    "domain": "mp.weixin.qq.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "title",
        "type": "str",
        "required": true,
        "help": "文章标题 (最长64字)"
      },
      {
        "name": "content",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "文章正文"
      },
      {
        "name": "author",
        "type": "str",
        "required": false,
        "help": "作者名 (最长8字)"
      },
      {
        "name": "cover-image",
        "type": "str",
        "required": false,
        "help": "封面图片路径 (会先上传到正文再设为封面)"
      },
      {
        "name": "summary",
        "type": "str",
        "required": false,
        "help": "文章摘要"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 180,
        "required": false,
        "help": "Max seconds for the overall command (default: 180)"
      }
    ],
    "columns": [
      "status",
      "detail"
    ],
    "type": "js",
    "modulePath": "weixin/create-draft.js",
    "sourceFile": "weixin/create-draft.js",
    "navigateBefore": false
  },
  {
    "site": "weixin",
    "name": "create-sticker",
    "description": "创建微信公众号贴图草稿（支持多图，描述按换行分段）",
    "access": "write",
    "example": "opencli weixin create-sticker \"描述\" --images a.png,b.png --title 标题",
    "domain": "mp.weixin.qq.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "content",
        "type": "str",
        "required": false,
        "positional": true,
        "help": "贴图描述 (最多1000字)"
      },
      {
        "name": "images",
        "type": "str",
        "required": true,
        "help": "贴图图片路径，逗号分隔，按顺序上传 (bmp/gif/jpg/png/webp)"
      },
      {
        "name": "title",
        "type": "str",
        "required": false,
        "help": "贴图标题 (最多20字，选填)"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 180,
        "required": false,
        "help": "Max seconds for the overall command (default: 180)"
      }
    ],
    "columns": [
      "status",
      "detail"
    ],
    "type": "js",
    "modulePath": "weixin/create-sticker.js",
    "sourceFile": "weixin/create-sticker.js",
    "navigateBefore": false
  },
  {
    "site": "weixin",
    "name": "download",
    "description": "下载微信公众号文章为 Markdown 格式",
    "access": "read",
    "domain": "mp.weixin.qq.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "url",
        "type": "str",
        "required": true,
        "help": "WeChat article URL (mp.weixin.qq.com/s/xxx)"
      },
      {
        "name": "output",
        "type": "str",
        "default": "./weixin-articles",
        "required": false,
        "help": "Output directory"
      },
      {
        "name": "download-images",
        "type": "boolean",
        "default": true,
        "required": false,
        "help": "Download images locally"
      },
      {
        "name": "verification-timeout",
        "type": "int",
        "default": 15,
        "required": false,
        "help": "Seconds to wait for the WeChat captcha to auto-resolve before failing (0 disables the wait)"
      }
    ],
    "columns": [
      "title",
      "author",
      "publish_time",
      "status",
      "size",
      "saved"
    ],
    "type": "js",
    "modulePath": "weixin/download.js",
    "sourceFile": "weixin/download.js",
    "navigateBefore": "https://mp.weixin.qq.com"
  },
  {
    "site": "weixin",
    "name": "drafts",
    "description": "列出微信公众号草稿箱",
    "access": "read",
    "domain": "mp.weixin.qq.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "最多显示条数"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 60,
        "required": false,
        "help": "Max seconds for the overall command (default: 60)"
      }
    ],
    "columns": [
      "Index",
      "Title",
      "Time"
    ],
    "type": "js",
    "modulePath": "weixin/drafts.js",
    "sourceFile": "weixin/drafts.js",
    "navigateBefore": false
  },
  {
    "site": "weixin",
    "name": "search",
    "description": "使用搜狗微信搜索公众号文章；如需导出正文 Markdown，请使用 weixin download 处理公众号文章链接",
    "access": "read",
    "domain": "www.sogou.com",
    "strategy": "public",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词；如需正文 Markdown，请使用 weixin download 处理公众号文章链接"
      },
      {
        "name": "page",
        "type": "int",
        "default": 1,
        "required": false,
        "help": "结果页码，从 1 开始"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "返回条数，最大 10"
      }
    ],
    "columns": [
      "rank",
      "page",
      "title",
      "url",
      "summary",
      "publish_time"
    ],
    "type": "js",
    "modulePath": "weixin/search.js",
    "sourceFile": "weixin/search.js"
  },
  {
    "site": "xianyu",
    "name": "chat",
    "description": "打开闲鱼聊一聊会话，并可选发送消息",
    "access": "write",
    "domain": "www.goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "item_id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "闲鱼商品 item_id"
      },
      {
        "name": "user_id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "聊一聊对方的 user_id / peerUserId"
      },
      {
        "name": "text",
        "type": "str",
        "required": false,
        "help": "Message to send after opening the chat"
      }
    ],
    "columns": [
      "status",
      "peer_name",
      "item_title",
      "price",
      "location",
      "message"
    ],
    "type": "js",
    "modulePath": "xianyu/chat.js",
    "sourceFile": "xianyu/chat.js",
    "navigateBefore": false
  },
  {
    "site": "xianyu",
    "name": "inbox",
    "description": "列出闲鱼最近私信会话",
    "access": "read",
    "domain": "www.goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of conversations to return"
      },
      {
        "name": "unread-only",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "Return only conversations with unread messages"
      },
      {
        "name": "resolve-ids",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "Click each visible conversation to resolve item_id and peer_user_id from the chat URL"
      }
    ],
    "columns": [
      "rank",
      "peer_name",
      "peer_user_id",
      "item_id",
      "item_title",
      "price",
      "last_message",
      "unread",
      "unread_count",
      "url"
    ],
    "type": "js",
    "modulePath": "xianyu/inbox.js",
    "sourceFile": "xianyu/inbox.js",
    "navigateBefore": false
  },
  {
    "site": "xianyu",
    "name": "item",
    "description": "查看闲鱼商品详情",
    "access": "read",
    "domain": "www.goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "item_id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "闲鱼商品 item_id"
      }
    ],
    "columns": [
      "item_id",
      "title",
      "price",
      "condition",
      "brand",
      "location",
      "seller_name",
      "want_count"
    ],
    "type": "js",
    "modulePath": "xianyu/item.js",
    "sourceFile": "xianyu/item.js",
    "navigateBefore": false
  },
  {
    "site": "xianyu",
    "name": "login",
    "description": "Open xianyu login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "user_id",
      "nickname"
    ],
    "type": "js",
    "modulePath": "xianyu/auth.js",
    "sourceFile": "xianyu/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "xianyu",
    "name": "messages",
    "description": "读取指定闲鱼私信会话的最近聊天内容",
    "access": "read",
    "domain": "www.goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "item_id",
        "type": "str",
        "required": false,
        "positional": true,
        "help": "闲鱼商品 item_id"
      },
      {
        "name": "user_id",
        "type": "str",
        "required": false,
        "positional": true,
        "help": "聊一聊对方的 user_id / peerUserId"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 50,
        "required": false,
        "help": "Number of visible messages to return"
      },
      {
        "name": "rank",
        "type": "int",
        "default": 0,
        "required": false,
        "help": "Conversation rank from xianyu inbox; clicks the visible row instead of requiring IDs"
      }
    ],
    "columns": [
      "index",
      "peer_name",
      "item_title",
      "message",
      "item_id",
      "peer_user_id",
      "url"
    ],
    "type": "js",
    "modulePath": "xianyu/messages.js",
    "sourceFile": "xianyu/messages.js",
    "navigateBefore": false
  },
  {
    "site": "xianyu",
    "name": "publish",
    "description": "发布闲鱼宝贝（需先在浏览器中登录闲鱼）",
    "access": "write",
    "domain": "www.goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "title",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品标题"
      },
      {
        "name": "description",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品描述/详情"
      },
      {
        "name": "price",
        "type": "float",
        "required": true,
        "positional": true,
        "help": "出售价格（元）"
      },
      {
        "name": "condition",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "成色：全新 / 几乎全新 / 轻微使用 / 明显使用 / 老旧"
      },
      {
        "name": "category",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "商品分类关键词（如：手机、衣服、图书）"
      },
      {
        "name": "original_price",
        "type": "float",
        "required": false,
        "help": "原价（选填，用于显示折扣）"
      },
      {
        "name": "location",
        "type": "str",
        "required": false,
        "help": "所在地区（选填，如：杭州）"
      },
      {
        "name": "images",
        "type": "str",
        "required": false,
        "help": "本地图片路径，多张用逗号分隔（选填，如：/tmp/a.jpg,/tmp/b.jpg）"
      }
    ],
    "columns": [
      "status",
      "item_id",
      "title",
      "price",
      "condition",
      "url",
      "message"
    ],
    "type": "js",
    "modulePath": "xianyu/publish.js",
    "sourceFile": "xianyu/publish.js",
    "navigateBefore": false
  },
  {
    "site": "xianyu",
    "name": "reply",
    "description": "回复指定闲鱼私信会话",
    "access": "write",
    "domain": "www.goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "item_id",
        "type": "str",
        "required": false,
        "positional": true,
        "help": "闲鱼商品 item_id"
      },
      {
        "name": "user_id",
        "type": "str",
        "required": false,
        "positional": true,
        "help": "聊一聊对方的 user_id / peerUserId"
      },
      {
        "name": "text",
        "type": "str",
        "required": true,
        "help": "Message text to send"
      },
      {
        "name": "rank",
        "type": "int",
        "default": 0,
        "required": false,
        "help": "Conversation rank from xianyu inbox; clicks the visible row instead of requiring IDs"
      }
    ],
    "columns": [
      "status",
      "peer_name",
      "item_title",
      "price",
      "location",
      "message"
    ],
    "type": "js",
    "modulePath": "xianyu/reply.js",
    "sourceFile": "xianyu/reply.js",
    "navigateBefore": false
  },
  {
    "site": "xianyu",
    "name": "search",
    "description": "搜索闲鱼商品（支持服务端价格区间 / 地区筛选）",
    "access": "read",
    "domain": "www.goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "搜索关键词"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "返回结果数（最多 60，自动翻页）"
      },
      {
        "name": "min-price",
        "type": "float",
        "required": false,
        "help": "最低价格（元），服务端筛选"
      },
      {
        "name": "max-price",
        "type": "float",
        "required": false,
        "help": "最高价格（元），服务端筛选"
      },
      {
        "name": "province",
        "type": "string",
        "required": false,
        "help": "省份名（如 广东），服务端按地区筛选"
      },
      {
        "name": "city",
        "type": "string",
        "required": false,
        "help": "城市名（如 深圳 / 湛江），可单独使用，服务端按地区筛选"
      }
    ],
    "columns": [
      "item_id",
      "rank",
      "title",
      "price",
      "condition",
      "brand",
      "location",
      "badge",
      "want",
      "url"
    ],
    "type": "js",
    "modulePath": "xianyu/search.js",
    "sourceFile": "xianyu/search.js",
    "navigateBefore": false
  },
  {
    "site": "xianyu",
    "name": "whoami",
    "description": "Show the current logged-in xianyu account",
    "access": "read",
    "domain": "goofish.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "user_id",
      "nickname"
    ],
    "type": "js",
    "modulePath": "xianyu/auth.js",
    "sourceFile": "xianyu/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "xiaohongshu",
    "name": "ask",
    "description": "Ask 小红书点点 and return the answer with citation sources.",
    "access": "write",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Question for 点点"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 90,
        "required": false,
        "help": "Seconds to wait for the 点点 answer"
      },
      {
        "name": "source-limit",
        "type": "int",
        "default": 10,
        "required": false,
        "help": "Maximum citation sources to return"
      }
    ],
    "columns": [
      "query",
      "answer",
      "source_count",
      "source_total_text",
      "sources_summary",
      "sources",
      "warning",
      "message_id",
      "conversation_id"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/ask.js",
    "sourceFile": "xiaohongshu/ask.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "comment",
    "description": "在小红书笔记下发表评论（走页面自带的已签名请求层，需 --execute 才会真的发出）",
    "access": "write",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "note",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Full note URL with xsec_token (preferred), or a 24-char hex note ID"
      },
      {
        "name": "text",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Comment text to post"
      },
      {
        "name": "execute",
        "type": "boolean",
        "required": false,
        "help": "Actually post the comment. Without it the command refuses to write."
      }
    ],
    "columns": [
      "status",
      "comment_id",
      "url",
      "message",
      "verified"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/comment.js",
    "sourceFile": "xiaohongshu/comment.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "comment-delete",
    "description": "删除自己在小红书笔记下的评论（走页面自带的已签名请求层，需 --execute 才会真的删除）",
    "access": "write",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "note",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Full note URL with xsec_token (preferred), or a 24-char hex note ID"
      },
      {
        "name": "comment-id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "The comment ID to delete (as printed by `xiaohongshu comment`)"
      },
      {
        "name": "execute",
        "type": "boolean",
        "required": false,
        "help": "Actually delete the comment. Without it the command refuses to write."
      }
    ],
    "columns": [
      "status",
      "comment_id",
      "note_id",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/comment-delete.js",
    "sourceFile": "xiaohongshu/comment-delete.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "comments",
    "description": "获取小红书笔记评论（支持楼中楼子回复）",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "note-id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Full Xiaohongshu note URL with xsec_token"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of top-level comments (max 50)"
      },
      {
        "name": "with-replies",
        "type": "boolean",
        "default": false,
        "required": false,
        "help": "Include nested replies; reply_to is the direct target shown by the page"
      }
    ],
    "columns": [
      "rank",
      "author",
      "userId",
      "profileUrl",
      "text",
      "likes",
      "time",
      "is_reply",
      "reply_to",
      "images"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/comments.js",
    "sourceFile": "xiaohongshu/comments.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "creator-note-detail",
    "description": "小红书单篇笔记详情页数据 (笔记信息 + 核心/互动数据 + 观看来源 + 观众画像 + 趋势数据)",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "note-id",
        "type": "string",
        "required": true,
        "positional": true,
        "help": "Note ID (from creator-notes or note-detail page URL)"
      }
    ],
    "columns": [
      "section",
      "metric",
      "value",
      "extra"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/creator-note-detail.js",
    "sourceFile": "xiaohongshu/creator-note-detail.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "creator-notes",
    "description": "小红书创作者笔记列表 + 每篇数据 (标题/日期/观看/点赞/收藏/评论)",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of notes to return"
      }
    ],
    "columns": [
      "rank",
      "id",
      "title",
      "date",
      "views",
      "likes",
      "collects",
      "comments",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/creator-notes.js",
    "sourceFile": "xiaohongshu/creator-notes.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "creator-notes-summary",
    "description": "小红书最近笔记批量摘要 (列表 + 单篇关键数据汇总)",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 3,
        "required": false,
        "help": "Number of recent notes to summarize"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 180,
        "required": false,
        "help": "Max seconds for the overall command (default: 180)"
      }
    ],
    "columns": [
      "rank",
      "id",
      "title",
      "published_at",
      "views",
      "likes",
      "collects",
      "comments",
      "shares",
      "avg_view_time",
      "rise_fans",
      "top_source",
      "top_source_pct",
      "top_interest",
      "top_interest_pct",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/creator-notes-summary.js",
    "sourceFile": "xiaohongshu/creator-notes-summary.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "creator-profile",
    "description": "小红书创作者账号信息 (粉丝/关注/获赞/成长等级)",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "field",
      "value"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/creator-profile.js",
    "sourceFile": "xiaohongshu/creator-profile.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "creator-stats",
    "description": "小红书创作者数据总览 (观看/点赞/收藏/评论/分享/涨粉，含每日趋势)",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "period",
        "type": "string",
        "default": "seven",
        "required": false,
        "help": "Stats period: seven or thirty",
        "choices": [
          "seven",
          "thirty"
        ]
      }
    ],
    "columns": [
      "metric",
      "total",
      "trend"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/creator-stats.js",
    "sourceFile": "xiaohongshu/creator-stats.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "delete-note",
    "description": "删除小红书已发布笔记 (creator center UI automation)",
    "access": "write",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "note-id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Note ID (e.g. 6a08ba0b000000000702a893 from xiaohongshu creator-notes / URL)"
      },
      {
        "name": "execute",
        "type": "boolean",
        "default": false,
        "required": false,
        "help": "Actually click delete + confirm. Default is dry-run target verification only."
      }
    ],
    "columns": [
      "status",
      "note_id",
      "message"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/delete-note.js",
    "sourceFile": "xiaohongshu/delete-note.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "download",
    "description": "下载小红书笔记中的图片和视频",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "note-id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Full Xiaohongshu note URL with xsec_token, or xhslink short link"
      },
      {
        "name": "output",
        "type": "str",
        "default": "./xiaohongshu-downloads",
        "required": false,
        "help": "Output directory"
      }
    ],
    "columns": [
      "index",
      "type",
      "status",
      "size"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/download.js",
    "sourceFile": "xiaohongshu/download.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "draft-clear",
    "description": "清空小红书本地草稿",
    "access": "write",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "type",
        "type": "str",
        "default": "image",
        "required": false,
        "help": "Draft type: image, video, article, audio, all"
      },
      {
        "name": "execute",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "Actually clear local drafts. Default is dry-run count only."
      }
    ],
    "columns": [
      "status",
      "type",
      "count",
      "message"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/draft-clear.js",
    "sourceFile": "xiaohongshu/draft-clear.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "draft-delete",
    "description": "删除一条小红书本地草稿",
    "access": "write",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Draft id returned by `opencli xiaohongshu drafts`"
      },
      {
        "name": "type",
        "type": "str",
        "default": "image",
        "required": false,
        "help": "Draft type: image, video, article, audio"
      },
      {
        "name": "execute",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "Actually delete the local draft. Default is dry-run verification only."
      }
    ],
    "columns": [
      "status",
      "id",
      "type",
      "message"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/draft-delete.js",
    "sourceFile": "xiaohongshu/draft-delete.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "draft-open",
    "description": "读取一条小红书本地草稿详情",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Draft id returned by `opencli xiaohongshu drafts`"
      },
      {
        "name": "type",
        "type": "str",
        "default": "image",
        "required": false,
        "help": "Draft type: image, video, article, audio"
      }
    ],
    "columns": [
      "id",
      "type",
      "title",
      "updated_at",
      "images",
      "content"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/draft-open.js",
    "sourceFile": "xiaohongshu/draft-open.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "drafts",
    "description": "小红书本地草稿箱列表",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "type",
        "type": "str",
        "default": "image",
        "required": false,
        "help": "Draft type: image, video, article, audio"
      }
    ],
    "columns": [
      "rank",
      "id",
      "type",
      "title",
      "updated_at",
      "images",
      "text_preview"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/drafts.js",
    "sourceFile": "xiaohongshu/drafts.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "feed",
    "description": "小红书首页推荐 Feed (reads hydrated Pinia store)",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of items to return"
      }
    ],
    "columns": [
      "id",
      "title",
      "author",
      "likes",
      "type",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/feed.js",
    "sourceFile": "xiaohongshu/feed.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "follow",
    "description": "关注小红书用户 (profile UI automation)",
    "access": "write",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "user-id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "User ID (e.g. 5d8f88dc0000000001005d3a) or profile URL"
      }
    ],
    "columns": [
      "status",
      "user_id",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/follow.js",
    "sourceFile": "xiaohongshu/follow.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "liked",
    "description": "小红书赞过笔记列表",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "string",
        "required": false,
        "help": "User id or profile URL (defaults to current logged-in user)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of notes to return"
      }
    ],
    "columns": [
      "rank",
      "id",
      "title",
      "author",
      "likes",
      "type",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/liked.js",
    "sourceFile": "xiaohongshu/liked.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "login",
    "description": "Open xiaohongshu login and wait until the browser session is authenticated",
    "access": "write",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum seconds to wait for the user to finish login"
      }
    ],
    "columns": [
      "status",
      "logged_in",
      "site",
      "username",
      "followers"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/auth.js",
    "sourceFile": "xiaohongshu/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent",
    "defaultWindowMode": "foreground"
  },
  {
    "site": "xiaohongshu",
    "name": "note",
    "description": "获取小红书笔记正文和互动数据",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "note-id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Full Xiaohongshu note URL with xsec_token"
      }
    ],
    "columns": [
      "field",
      "value"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/note.js",
    "sourceFile": "xiaohongshu/note.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "notifications",
    "description": "小红书通知 (mentions/likes/connections)",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "intercept",
    "browser": true,
    "args": [
      {
        "name": "type",
        "type": "str",
        "default": "mentions",
        "required": false,
        "help": "Notification type: mentions, likes, or connections"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of notifications to return"
      }
    ],
    "columns": [
      "rank",
      "user",
      "action",
      "content",
      "note",
      "time"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/notifications.js",
    "sourceFile": "xiaohongshu/notifications.js",
    "navigateBefore": true
  },
  {
    "site": "xiaohongshu",
    "name": "publish",
    "description": "小红书发布图文笔记 (creator center UI automation)",
    "access": "write",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "content",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "笔记正文"
      },
      {
        "name": "title",
        "type": "str",
        "required": true,
        "help": "笔记标题 (最多20字)"
      },
      {
        "name": "images",
        "type": "str",
        "required": false,
        "help": "图片路径，逗号分隔，最多9张 (jpg/png/gif/webp)"
      },
      {
        "name": "card-text",
        "type": "str",
        "required": false,
        "help": "文字配图卡片文字，多张卡片用 ||| 分隔，卡内换行用 \\n"
      },
      {
        "name": "card-style",
        "type": "str",
        "required": false,
        "help": "文字配图卡片样式，运行时按页面实际选项匹配；找不到会失败。省略时使用基础。可选: 基础(默认兜底，万能) 边框(金句/要点卡) 备忘(提醒/随手记) 清新(日常/清单贴士) 涂写(随笔/碎碎念) 便签(笔记/提醒) 光影(情绪/文艺) 涂鸦(趣味/童话) 简约(干货/观点) 手写(日记/情感) 插图(生活方式/轻松话题) 美漫(活力/趣味/故事感) 弥散(弥散光氛围) 柔和(柔和/温柔金句) 印刷(印刷海报/排版) 科技(科技/产品) 贺卡(节日祝福) 札记(艺术/水彩氛围) 书摘(书摘/引用) 手帐(手帐拼贴) 几何(醒目/有力主张)"
      },
      {
        "name": "topics",
        "type": "str",
        "required": false,
        "help": "话题标签，逗号分隔，不含 # 号"
      },
      {
        "name": "draft",
        "type": "bool",
        "default": false,
        "required": false,
        "help": "保存为草稿，不直接发布"
      }
    ],
    "columns": [
      "status",
      "detail"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/publish.js",
    "sourceFile": "xiaohongshu/publish.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "saved",
    "description": "小红书收藏笔记列表",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "string",
        "required": false,
        "help": "User id or profile URL (defaults to current logged-in user)"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of notes to return"
      }
    ],
    "columns": [
      "rank",
      "id",
      "title",
      "author",
      "likes",
      "type",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/saved.js",
    "sourceFile": "xiaohongshu/saved.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "search",
    "description": "搜索小红书笔记",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "query",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Search keyword"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 20,
        "required": false,
        "help": "Number of results"
      },
      {
        "name": "sort",
        "type": "string",
        "default": "comprehensive",
        "required": false,
        "help": "Sort order",
        "choices": [
          "comprehensive",
          "latest",
          "most-liked",
          "most-commented",
          "most-collected"
        ]
      },
      {
        "name": "note-type",
        "type": "string",
        "default": "all",
        "required": false,
        "help": "Note type",
        "choices": [
          "all",
          "video",
          "image"
        ]
      },
      {
        "name": "publish-time",
        "type": "string",
        "default": "anytime",
        "required": false,
        "help": "Publish time range",
        "choices": [
          "anytime",
          "day",
          "week",
          "half-year"
        ]
      },
      {
        "name": "scope",
        "type": "string",
        "default": "all",
        "required": false,
        "help": "Search scope",
        "choices": [
          "all",
          "seen",
          "unseen",
          "following"
        ]
      },
      {
        "name": "location",
        "type": "string",
        "default": "all",
        "required": false,
        "help": "Location distance",
        "choices": [
          "all",
          "same-city",
          "nearby"
        ]
      }
    ],
    "columns": [
      "rank",
      "title",
      "author",
      "likes",
      "collects",
      "comments",
      "published_at",
      "url",
      "author_url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/search.js",
    "sourceFile": "xiaohongshu/search.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "unfollow",
    "description": "取消关注小红书用户 (profile UI automation)",
    "access": "write",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "user-id",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "User ID (e.g. 5d8f88dc0000000001005d3a) or profile URL"
      }
    ],
    "columns": [
      "status",
      "user_id",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/unfollow.js",
    "sourceFile": "xiaohongshu/unfollow.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "user",
    "description": "Get public notes from a Xiaohongshu user profile",
    "access": "read",
    "domain": "www.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "id",
        "type": "string",
        "required": true,
        "positional": true,
        "help": "User id or profile URL"
      },
      {
        "name": "limit",
        "type": "int",
        "default": 15,
        "required": false,
        "help": "Number of notes to return (1-1000)"
      },
      {
        "name": "timeout",
        "type": "int",
        "default": 300,
        "required": false,
        "help": "Maximum loading time in seconds (1-1800)"
      }
    ],
    "columns": [
      "id",
      "title",
      "type",
      "likes",
      "url"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/user.js",
    "sourceFile": "xiaohongshu/user.js",
    "navigateBefore": false
  },
  {
    "site": "xiaohongshu",
    "name": "whoami",
    "description": "Show the current logged-in xiaohongshu account",
    "access": "read",
    "domain": "creator.xiaohongshu.com",
    "strategy": "cookie",
    "browser": true,
    "args": [],
    "columns": [
      "logged_in",
      "site",
      "username",
      "followers"
    ],
    "type": "js",
    "modulePath": "xiaohongshu/auth.js",
    "sourceFile": "xiaohongshu/auth.js",
    "navigateBefore": false,
    "siteSession": "persistent"
  },
  {
    "site": "youtube",
    "name": "comment",
    "description": "Post a top-level comment on a YouTube video (requires --execute)",
    "access": "write",
    "domain": "www.youtube.com",
    "strategy": "cookie",
    "browser": true,
    "args": [
      {
        "name": "url",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "YouTube video URL or video ID"
      },
      {
        "name": "text",
        "type": "str",
        "required": true,
        "positional": true,
        "help": "Comment text to post"
      },
      {
        "name": "execute",
        "type": "boolean",
        "required": false,
        "help": "Actually post the comment. Without it the command refuses to write."
      }
    ],
    "columns": [
      "status",
      "comment_id",
      "url",
      "message",
      "verified"
    ],
    "type": "js",
    "modulePath": "youtube/comment.js",
    "sourceFile": "youtube/comment.js",
    "navigateBefore": false
  }
]

