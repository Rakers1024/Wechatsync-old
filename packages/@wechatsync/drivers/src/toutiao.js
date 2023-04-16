export default class ToutiaoAdapter {
  constructor() {
    // this.skipReadImage = true
    this.name = 'toutiao'
  }

  async getMetaData() {
    var res = await $.ajax({
      url: 'https://mp.toutiao.com/mp/agw/media/get_media_info',
    })
    res = JSON.parse(res)
    return {
      uid: res.data.user.id,
      title: res.data.user.screen_name,
      avatar: res.data.user.https_avatar_url,
      supportTypes: ['html'],
      type: 'toutiao',
      displayName: '头条',
      home: 'https://mp.toutiao.com/profile_v3/graphic/publish',
      icon: 'https://sf1-ttcdn-tos.pstatp.com/obj/ttfe/pgcfe/sz/mp_logo.png',
    }
  }

  async addPost(post) {
    return {
      status: 'success',
      post_id: 0,
    }
  }

  async editPost(post_id, post) {
    var pgc_feed_covers = []
    if (post.post_thumbnail_raw && post.post_thumbnail_raw.images) {
      pgc_feed_covers.push({
        id: 0,
        url: post.post_thumbnail_raw.url,
        uri: post.post_thumbnail_raw.images[0].origin_web_uri,
        origin_uri: post.post_thumbnail_raw.images[0].origin_web_uri,
        ic_uri: '',
        thumb_width: post.post_thumbnail_raw.images[0].width,
        thumb_height: post.post_thumbnail_raw.images[0].height,
      })
    }

    await $.get('https://mp.toutiao.com/profile_v3/graphic/publish')
    var res = await $.ajax({
      // url:'https://mp.toutiao.com/core/article/edit_article_post/?source=mp&type=article',
      url:
        'https://mp.toutiao.com/mp/agw/article/publish?source=mp&type=article',
      type: 'POST',
      dataType: 'JSON',
      data: {
        title: post.post_title,
        article_ad_type: 2,
        article_type: 0,
        from_diagnosis: 0,
        origin_debut_check_pgc_normal: 0,
        tree_plan_article: 0,
        save: 0,
        pgc_id: 0,
        content: post.post_content,
        pgc_feed_covers: JSON.stringify(pgc_feed_covers),
      },
    })

    if (!res.data) {
      throw new Error(res.message)
    }

    return {
      status: 'success',
      post_id: res.data.pgc_id,
      draftLink:
        'https://mp.toutiao.com/profile_v3/graphic/publish?pgc_id=' +
        res.data.pgc_id,
    }
  }

  async uploadFileBySrc(file) {
    var src = file.src
    var res = await $.ajax({
      url: 'https://mp.toutiao.com/tools/catch_picture/',
      type: 'POST',
      headers: {
        accept: '*/*',
      },
      data: {
        upfile: src,
        version: 2,
      },
    })

    // throw new Error('fuck');
    if (res.images && !res.images.length) {
      throw new Error('图片上传失败 ' + src)
    }

    // http only
    console.log('uploadFile', res)
    return [res]
  }

  async uploadFile(file) {
    var src = file.src
    var uploadUrl =
      'https://mp.toutiao.com/mp/agw/article_material/photo/upload_picture?type=ueditor&pgc_watermark=1&action=uploadimage&encode=utf-8'
    // var blob = new Blob([file.bits], {
    //   type: file.type
    // });
    var file = new File([file.bits], 'temp', {
      type: file.type,
    })
    var formdata = new FormData()
    formdata.append('upfile', file)
    var res = await axios({
      url: uploadUrl,
      method: 'post',
      data: formdata,
      headers: { 'Content-Type': 'multipart/form-data' },
    })

    if (res.data.state != 'SUCCESS') {
      throw new Error('图片上传失败 ' + src)
    }
    // http only
    console.log('uploadFile', res)
    return [
      {
        id: res.data.original,
        object_key: res.data.original,
        url: res.data.url,
        images: [res.data],
      },
    ]
  }

  async preEditPost(post) {
    var div = $('<div>')
    $('body').append(div)

    div.html(post.content)

    // var org = $(post.content);
    // var doc = $('<div>').append(org.clone());

    var doc = div
    var pres = doc.find('a')
    for (let mindex = 0; mindex < pres.length; mindex++) {
      const pre = pres.eq(mindex)
      try {
        pre.after(pre.html()).remove()
      } catch (e) {}
    }

    var pres = doc.find('iframe')
    for (let mindex = 0; mindex < pres.length; mindex++) {
      const pre = pres.eq(mindex)
      try {
        pre.remove()
      } catch (e) {}
    }

    try {
      const images = doc.find('img')
      for (let index = 0; index < images.length; index++) {
        const image = images.eq(index)
        const imgSrc = image.attr('src')
        if (imgSrc && imgSrc.indexOf('.svg') > -1) {
          console.log('remove svg Image')
          image.remove()
        }
      }
      const qqm = doc.find('qqmusic')
      qqm.next().remove()
      qqm.remove()
    } catch (e) {}

    post.content = $('<div>')
      .append(doc.clone())
      .html()
    console.log('post', post)
  }

  editImg(img, source) {
    img.attr('web_uri', source.images[0].origin_web_uri)
  }
  //   <img class="" src="http://p2.pstatp.com/large/pgc-image/bc0a9fc8e595453083d85deb947c3d6e" data-ic="false" data-ic-uri="" data-height="1333" data-width="1000" image_type="1" web_uri="pgc-image/bc0a9fc8e595453083d85deb947c3d6e" img_width="1000" img_height="1333"></img>

  //https://mp.toutiao.com/mp/agw/creator_center/list?type=0&status=2&start_cursor=0&end_cursor=0&total_end_cursor=0&size=10&mode=2&need_stat=true&wenda_type=1&page_time=%7B%22index%22%3A1%2C%22time_stamp%22%3A0%7D&filter_params=%7B%22search_word%22%3A%22%22%2C%22source%22%3A0%7D&wtt_need_comment=true&app_id=1231
  async creator_center_list() {
    var res = await $.ajax({
      url: 'https://mp.toutiao.com/mp/agw/creator_center/list',
      type: 'GET',
      dataType: 'JSON',
      headers: {
        accept: '*/*',
      },
      data: {
        type: 0,
        status: 2,
        start_cursor: 0,
        end_cursor: 0,
        total_end_cursor: 0,
        size: 10,
        mode: 2,
        need_stat: true,
        wenda_type: 1,
        page_time: '{"index":1,"time_stamp":0}',
        filter_params: '{"search_word":"","source":0}',
        wtt_need_comment: true,
        app_id: 1231,
      },
    })
    console.log('creator_center_list', res)
    return res
  }

  async addPromotion(post) {
    //添加往期回顾
    const data = await this.creator_center_list()
    if (data.code == 0) {
      var pressList = data.contents.map(item => item.article_attr)
      console.log('pressList', pressList)

      //只需要前三篇
      pressList = pressList.slice(0, 3)

      let recommend = `<section>
      <section style="margin:10px 0px;">
          <section
              style="margin-left: 15px; background-color: rgb(229, 243, 252); padding: 5px 15px 8px; color: rgb(0, 105, 174); display: inline-block; box-sizing: border-box;">
              <p style="letter-spacing: 2px;">往期回顾</p>
          </section>
          <section
              style="margin-top:-7px;border:solid 1px #618ac9;border-left:none;border-right:none;padding:5px 10px 10px;transform: rotateZ(0deg);-webkit-transform: rotateZ(0deg);-moz-transform: rotateZ(0deg);-ms-transform: rotateZ(0deg);-o-transform: rotateZ(0deg);">`

      pressList.forEach(item => {
        recommend += `<p><span style="letter-spacing: 1.5px;"><span
        style="color: #618AC9; --tt-darkmode-color: #618AC9;">◆<syl-inline __syl_tag="true" contenteditable="false"
            draggable="true">
            <templ style="display: none;"><a class="pgc-link" data-content="mp" data-source="innerLink"
                    href='https://www.toutiao.com/i${item.gid}/' rel="noopener noreferrer"
                    target="_blank">${item.rich_title}</a></templ>
        </syl-inline></span></span><br></p>`
      })

      recommend += `</section></section></section>`

      //格式化recommend 去换行等
      recommend = recommend.replace(/>[\n][ ]*/g, '>')

      //格式化content 去换行等
      post.content = post.content.replace(/>[\n][ ]*/g, '>')

      post.content = post.content.trim() + `${recommend}`
    }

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
