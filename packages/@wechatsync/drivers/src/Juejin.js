export default class JuejinAdapter {
  constructor(ac) {
    this.version = '0.0.2'
    this.name = 'juejin'

    // modify origin headers
    modifyRequestHeaders(
      'api.juejin.cn',
      {
        Origin: 'https://juejin.cn',
        Referer: 'https://juejin.cn/',
      },
      ['*://api.juejin.cn/*'],
      function(details) {
        if (details.initiator && details.initiator.indexOf('juejin.cn') > -1) {
          details.requestHeaders = details.requestHeaders.map(_ => {
            if (_.name === 'Origin') {
              _.value = details.initiator
            }

            if (_.name === 'Referer') {
              _.value = details.initiator + '/'
            }

            return _
          })
        }
      }
    )
  }

  async getMetaData() {
    var data = await $.get('https://api.juejin.cn/user_api/v1/user/get')
    console.log(data)
    return {
      uid: data.data.user_id,
      title: data.data.user_name,
      avatar: data.data.avatar_large,
      type: 'juejin',
      displayName: '掘金',
      raw: data.data,
      supportTypes: ['markdown', 'html'],
      home: 'https://juejin.cn/editor/drafts',
      icon: 'https://juejin.cn/favicon.ico',
    }
  }

  async addPost(post, _instance) {
    return {
      status: 'success',
      post_id: 0,
    }
  }

  async editPost(post_id, post) {
    // console.log('TurndownService', turndown)
    // var turndownService = new turndown()
    // turndownService.use(tools.turndownExt)
    // var markdown = turndownService.turndown(post.post_content)
    var tags = []
    var doc = $(post.post_content)
    var as = doc.find('a')
    for (let i = 0; i < as.length; i++) {
      const a = as.eq(i)
      let href = a.attr('href')
      if (href && href.indexOf('https://www.chengzz.com/tag/') == 0) {
        tags.push({
          href,
          title: a.attr('title'),
          text: a.text(),
        })
      }
    }
    let content = post.markdownArticle.trim()
    tags.forEach(item => {
      content = content.replace(item.text, `[${item.text}](${item.href})`) //只替换一次
    })
    var markdown = content

    const { data } = await axios.post(
      'https://api.juejin.cn/content_api/v1/article_draft/create',
      {
        brief_content: '',
        category_id: '0',
        cover_image: '',
        edit_type: 10,
        html_content: 'deprecated',
        link_url: '',
        mark_content: markdown,
        tag_ids: [],
        title: post.post_title,
      }
    )
    var post_id = data.data.id
    console.log(data)
    return {
      status: 'success',
      post_id: post_id,
      draftLink: 'https://juejin.cn/editor/drafts/' + post_id,
    }
  }

  async uploadFile(file) {
    var src = file.src
    var imageId = Date.now() + Math.floor(Math.random() * 1000)
    const { data } = await axios.post('https://juejin.cn/image/urlSave', {
      url: src,
    })
    return [
      {
        id: imageId,
        object_key: imageId,
        url: data.data,
      },
    ]
  }

  async preEditPost(post) {
    var div = $('<div>')
    $('body').append(div)
    try {
      console.log('zihu.Juejin')
      div.html(post.content)
      var doc = div
      tools.processDocCode(div)
      tools.makeImgVisible(div)

      var tempDoc = $('<div>').append(doc.clone())
      post.content =
        tempDoc.children('div').length == 1
          ? tempDoc.children('div').html()
          : tempDoc.html()

      console.log('after.predEdit', post.content)
    } catch (e) {
      console.log('preEdit.error', e)
    }
  }

  addPromotion(post) {
    var sharcode = `
    <blockquote>
    <br>版权声明：本文为「<a href="https://www.chengzz.com" class="external" target="_blank">诚哥博客</a>」的原创文章，遵循CC 4.0 BY-SA版权协议，转载请附上原文出处链接及本声明。
    <br>原文链接：<a href="${post.url}" class="external" target="_blank">${post.url}</a>
    </blockquote>
    `
    post.content = post.content.trim() + `${sharcode}`

    var markdownAharcode = `

> 本文由「[诚哥博客](https://www.chengzz.com)」原创，遵循CC 4.0 BY-SA版权协议，转载请附上原文出处链接及本声明。
> 原文链接：[${post.title}](${post.url})
`

    post.markdownArticle = post.markdownArticle.trim() + `${markdownAharcode}`
  }
}
