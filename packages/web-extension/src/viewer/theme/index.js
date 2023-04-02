/**
 * @Author: Rakers
 * @Date: 2023/03/28 22:43
 * @Description: 主题地址：https://product.mdnice.com/themes/
 */

import atomOneDark from './code/atomOneDark'
import atomOneLight from './code/atomOneLight'
import github from './code/github'
import monokai from './code/monokai'
import vs2015 from './code/vs2015'
import xcode from './code/xcode'

import basic from './basic'
import font from './font'

import 默认 from './theme/默认'
import 萌绿 from './theme/萌绿'
import 科技蓝 from './theme/科技蓝'
import 锤子便签 from './theme/锤子便签'
import 草原绿 from './theme/草原绿'
import 极简黑 from './theme/极简黑'
import 萌粉 from './theme/萌粉'
import 雁栖湖 from './theme/雁栖湖'

export default {
  basic,
  font,
  code: {
    atomOneDark,
    atomOneLight,
    github,
    monokai,
    vs2015,
    xcode,
  },
  // theme: {
  //   koala,
  // },
  themeList: [萌绿, 默认, 科技蓝, 锤子便签, 草原绿, 极简黑, 萌粉, 雁栖湖],
}
