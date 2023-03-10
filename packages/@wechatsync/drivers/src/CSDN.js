// const TurndownService = turndown

function createUuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = (Math.random() * 16) | 0
    var v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function signCSDN(apiPath, contentType = 'application/json') {
  var once = createUuid()
  var signStr = `POST
*/*

application/json

x-ca-key:203803574
x-ca-nonce:${once}
${apiPath}`
  var hash = CryptoJS.HmacSHA256(signStr, '9znpamsyl2c7cdrr9sas0le9vbc3r6ba')
  var hashInBase64 = CryptoJS.enc.Base64.stringify(hash)
  return {
    accept: '*/*',
    'content-type': contentType,
    'x-ca-key': 203803574,
    'x-ca-nonce': once,
    'x-ca-signature': hashInBase64,
    'x-ca-signature-headers': 'x-ca-key,x-ca-nonce',
  }
}

function validateFileExt(ext) {
  switch (ext.toLowerCase()) {
    case 'jpg':
    case 'png':
    case 'jpeg':
    case 'gif':
      return true
    default:
      return false
  }
}

export default class CSDNAdapter {
  constructor() {
    this.name = 'csdn'
    modifyRequestHeaders(
      'bizapi.csdn.net/',
      {
        Origin: 'https://editor.csdn.net',
        Referer: 'https://editor.csdn.net/',
      },
      ['*://bizapi.csdn.net/blog-console-api/v3/*']
    )
    modifyRequestHeaders(
      'g-api.csdn.net/',
      {
        Origin: 'https://blog.csdn.net',
        Referer: 'https://blog.csdn.net/',
      },
      ['*://g-api.csdn.net/community/toolbar-api/v1/*']
    )
  }

  async getMetaData() {
    var res = await $.get(
      'https://g-api.csdn.net/community/toolbar-api/v1/get-user-info'
    )
    return {
      uid: '', // uid: res.data.data.name, //'Rakers1024', //res.data.csdnid,
      title: res.data.nickName, //'Rakers1024', //res.data.name,
      avatar: res.data.avatar, //'https://profile.csdnimg.cn/2/D/7/3_rakers1024', //res.data.avatar,
      type: 'csdn',
      displayName: 'CSDN',
      supportTypes: ['markdown', 'html'],
      home: 'https://mp.csdn.net/',
      icon: 'https://g.csdnimg.cn/static/logo/favicon32.ico',
    }
  }

  // async requestUpload(filename) {
  //   const api =
  //     'https://imgservice.csdn.net/direct/v1.0/image/upload?watermark=&type=blog&rtype=markdown'
  //   const fileExt = file.name.split('.').pop()
  //   if (!validateFileExt(fileExt)) {
  //     return null
  //   }

  //   var res = await axios({
  //     url: api,
  //     method: 'get',
  //     headers: {
  //       'x-image-app': 'direct_blog',
  //       'x-image-suffix': fileExt,
  //       'x-image-dir': 'direct',
  //       'x-image-template': 'standard',
  //     },
  //   })
  //   if (res.status !== 200 || res.data.code !== 200) {
  //     console.log(res)
  //     return null
  //   }
  //   return res.data.data
  // }

  async uploadFile(file) {
    async function requestUpload(filename) {
      const api =
        'https://imgservice.csdn.net/direct/v1.0/image/upload?watermark=&type=blog&rtype=markdown'
      const fileExt = file.name.split('.').pop()
      if (!validateFileExt(fileExt)) {
        return null
      }

      var res = await axios({
        url: api,
        method: 'get',
        headers: {
          'x-image-app': 'direct_blog',
          'x-image-suffix': fileExt,
          'x-image-dir': 'direct',
          'x-image-template': 'standard',
        },
      })
      if (res.status !== 200 || res.data.code !== 200) {
        console.log(res)
        return null
      }
      return res.data.data
    }
    const uploadData = await requestUpload(file.name)
    if (!uploadData) {
      return [{ url: file.src }]
    }

    const uploadUrl = uploadData.host
    const form = new FormData()
    form.append('key', uploadData.filePath)
    form.append('policy', uploadData.policy)
    form.append('OSSAccessKeyId', uploadData.accessId)
    form.append('success_action_status', '200')
    form.append('signature', uploadData.signature)
    form.append('callback', uploadData.callbackUrl)

    const f = new File([file.bits], 'temp', {
      type: file.type,
    })
    form.append('file', f)

    var res = await axios({
      url: uploadUrl,
      method: 'post',
      data: form,
    })
    if (res.status !== 200 || res.data.code !== 200) {
      console.log(res)
      return [{ url: file.src }]
    }
    return [{ url: res.data.data.imageUrl }]
  }

  async addPost(post) {
    return {
      status: 'success',
      post_id: 0,
    }
  }
  async editPost(post_id, post) {
    // 支持HTML
    // if (!post.markdown) {
    //   var turndownService = new turndown()
    //   turndownService.use(tools.turndownExt)
    //   var markdown = turndownService.turndown(post.post_content)
    //   console.log(markdown)
    //   post.markdown = markdown
    // }
    let markdown = post.markdownArticle.trim()
    post.post_images.forEach(item => {
      markdown = markdown.replace(item.old, item.new)
    })
    post.post_tags.forEach(item => {
      markdown = markdown.replace(item.text, `[${item.text}](${item.href})`) //只替换一次
    })

    var postStruct = {
      content: post.post_content,
      markdowncontent: markdown, //post.markdown,
      not_auto_saved: '1',
      readType: 'public',
      source: 'pc_mdeditor',
      status: 2,
      title: post.post_title,
    }
    var headers = signCSDN('/blog-console-api/v3/mdeditor/saveArticle')
    var res = await axios.post(
      'https://bizapi.csdn.net/blog-console-api/v3/mdeditor/saveArticle',
      postStruct,
      {
        headers: headers,
      }
    )
    post_id = res.data.data.id
    console.log(res)
    return {
      status: 'success',
      post_id: post_id,
      draftLink: 'https://editor.csdn.net/md?articleId=' + post_id,
    }
  }

  async preEditPost(post) {
    var div = $('<div>')
    $('body').append(div)
    try {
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
