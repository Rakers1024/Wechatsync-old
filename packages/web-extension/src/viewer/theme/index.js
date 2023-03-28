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

import 萌绿 from './theme/萌绿'
import 科技蓝 from './theme/科技蓝'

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
  themeList: [萌绿, 科技蓝],
}
