<!-- <template>
  <div>
    <component :is="reactComponent"></component>
  </div>
</template>

<script>
import { compile } from 'vue-template-compiler'
//react组件
import MarkdownNice from '../../../../markdown-nice/lib/Lib'

export default {
  name: 'MarkdownNiceVue',
  data() {
    return {
      reactComponent: null,
    }
  },
  mounted() {
    // 使用compile方法将React组件转换为Vue组件
    this.reactComponent = compile('<MarkdownNice />').render
  },
}
</script> -->

<template>
  <div>
    <div v-html="reactComponent"></div>
  </div>
</template>

<script>
//react组件
import MarkdownNice from '../../../../markdown-nice/lib/Lib'
import React from 'react'
import ReactDOMServer from 'react-dom/server'

export default {
  name: 'MarkdownNiceVue',
  data() {
    return {
      reactComponent: null,
    }
  },
  mounted() {
    // 将React组件渲染为HTML字符串
    const htmlString = ReactDOMServer.renderToString(<MarkdownNice />)
    // 将HTML字符串赋值给reactComponent
    this.reactComponent = htmlString
  },
}
</script>
