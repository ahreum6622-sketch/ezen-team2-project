// 챔피언마다 다른 만화 칸 모양과 자리. 화면에서 맞춘 값이라 글만 바꿀 때는 건드리지 않아도 됨
// hero: 튀어나온 챔피언, main: 큰 칸, eye: 얼굴 칸, side: 옆 칸, bubble: 말풍선, name: 소개 칸, sound: 효과음
export const layouts = {
  "ezreal": {
    "hero": {
      "left": "158px",
      "top": "192px",
      "width": "396px",
      "clip": "polygon(0px 180px, 430px 180px, 430px 557px, 416px 558px, 14px 592px, 0px 593px)"
    },
    "main": {
      "left": "14px",
      "top": "224px",
      "width": "402px",
      "height": "368px",
      "clip": "polygon(0px 48px, 402px 0px, 402px 334px, 0px 368px)",
      "line": "M14 272L416 224L416 558L14 592Z"
    },
    "eye": {
      "left": "14px",
      "top": "126px",
      "width": "238px",
      "height": "136px",
      "clip": "polygon(0px 0px, 238px 0px, 220px 110px, 0px 136px)",
      "line": "M14 126L252 126L234 236L14 262Z",
      "img": {
        "left": "-215px",
        "top": "-168px",
        "width": "1100px",
        "transformOrigin": "331px 232px"
      }
    },
    "side": {
      "left": "244px",
      "top": "126px",
      "width": "172px",
      "height": "109px",
      "clip": "polygon(18px 0px, 172px 0px, 172px 88px, 0px 109px)",
      "line": "M262 126L416 126L416 214L244 235Z"
    },
    "bubble": {
      "left": "33px",
      "top": "280px",
      "width": "212px",
      "tail": {
        "left": "136px",
        "top": "auto",
        "bottom": "-33px",
        "transform": "scale(1, 1)"
      }
    },
    "name": {
      "left": "16px",
      "top": "501px"
    },
    "sound": {
      "left": "176px",
      "top": "204px"
    }
  },
  "garen": {
    "hero": {
      "left": "12px",
      "top": "146px",
      "width": "276px",
      "clip": "polygon(0px 100px, 430px 100px, 430px 441px, 416px 442px, 14px 489px, 0px 490px)"
    },
    "main": {
      "left": "14px",
      "top": "126px",
      "width": "402px",
      "height": "363px",
      "clip": "polygon(0px 0px, 402px 0px, 402px 316px, 0px 363px)",
      "line": "M14 126L416 126L416 442L14 489Z"
    },
    "eye": {
      "left": "160px",
      "top": "452px",
      "width": "256px",
      "height": "133px",
      "clip": "polygon(16px 28px, 256px 0px, 256px 104px, 0px 133px)",
      "line": "M176 480L416 452L416 556L160 585Z",
      "img": {
        "left": "-354px",
        "top": "-106px",
        "width": "896px",
        "transformOrigin": "486px 172px"
      }
    },
    "side": {
      "left": "14px",
      "top": "481px",
      "width": "152px",
      "height": "121px",
      "clip": "polygon(0px 18px, 152px 0px, 136px 105px, 0px 121px)",
      "line": "M14 499L166 481L150 586L14 602Z"
    },
    "bubble": {
      "left": "202px",
      "top": "336px",
      "width": "200px",
      "tail": {
        "left": "32px",
        "top": "-33px",
        "bottom": "auto",
        "transform": "scale(-1, -1)"
      }
    },
    "name": {
      "left": "16px",
      "top": "379px"
    },
    "sound": {
      "left": "318px",
      "top": "528px"
    }
  },
  "teemo": {
    "hero": {
      "left": "-46px",
      "top": "256px",
      "width": "560px",
      "clip": "polygon(0px 100px, 430px 100px, 430px 556px, 416px 557px, 158px 580px, 0px 581px)"
    },
    "main": {
      "left": "158px",
      "top": "126px",
      "width": "258px",
      "height": "454px",
      "clip": "polygon(48px 0px, 258px 0px, 258px 431px, 0px 454px)",
      "line": "M206 126L416 126L416 557L158 580Z"
    },
    "eye": {
      "left": "14px",
      "top": "126px",
      "width": "182px",
      "height": "158px",
      "clip": "polygon(0px 0px, 182px 0px, 166px 136px, 0px 158px)",
      "line": "M14 126L196 126L180 262L14 284Z",
      "img": {
        "left": "-372px",
        "top": "-102px",
        "width": "780px",
        "transformOrigin": "462px 180px"
      }
    },
    "side": {
      "left": "14px",
      "top": "272px",
      "width": "165px",
      "height": "322px",
      "clip": "polygon(0px 22px, 165px 0px, 134px 309px, 0px 322px)",
      "line": "M14 294L179 272L148 581L14 594Z"
    },
    "bubble": {
      "left": "24px",
      "top": "312px",
      "width": "206px",
      "tail": {
        "left": "136px",
        "top": "auto",
        "bottom": "-33px",
        "transform": "scale(1, 1)"
      }
    },
    "name": {
      "left": "16px",
      "top": "497px"
    },
    "sound": {
      "left": "124px",
      "top": "240px"
    }
  },
  "jhin": {
    "hero": {
      "left": "30px",
      "top": "216px",
      "width": "436px",
      "clip": "polygon(0px 100px, 430px 100px, 430px 441px, 416px 442px, 14px 489px, 0px 490px)"
    },
    "main": {
      "left": "14px",
      "top": "126px",
      "width": "402px",
      "height": "363px",
      "clip": "polygon(0px 0px, 402px 0px, 402px 316px, 0px 363px)",
      "line": "M14 126L416 126L416 442L14 489Z"
    },
    "eye": {
      "left": "160px",
      "top": "452px",
      "width": "256px",
      "height": "133px",
      "clip": "polygon(16px 28px, 256px 0px, 256px 104px, 0px 133px)",
      "line": "M176 480L416 452L416 556L160 585Z",
      "img": {
        "left": "-323px",
        "top": "-27px",
        "width": "806px",
        "transformOrigin": "455px 93px"
      }
    },
    "side": {
      "left": "14px",
      "top": "481px",
      "width": "152px",
      "height": "121px",
      "clip": "polygon(0px 18px, 152px 0px, 136px 105px, 0px 121px)",
      "line": "M14 499L166 481L150 586L14 602Z"
    },
    "bubble": {
      "left": "26px",
      "top": "146px",
      "width": "212px",
      "tail": {
        "left": "140px",
        "top": "auto",
        "bottom": "-33px",
        "transform": "scale(1, 1)"
      }
    },
    "name": {
      "left": "16px",
      "top": "390px"
    },
    "sound": {
      "left": "318px",
      "top": "528px"
    }
  },
  "samira": {
    "hero": {
      "left": "-60px",
      "top": "226px",
      "width": "620px",
      "clip": "polygon(0px 118px, 430px 118px, 430px 557px, 416px 558px, 14px 592px, 0px 593px)"
    },
    "main": {
      "left": "14px",
      "top": "224px",
      "width": "402px",
      "height": "368px",
      "clip": "polygon(0px 48px, 402px 0px, 402px 334px, 0px 368px)",
      "line": "M14 272L416 224L416 558L14 592Z"
    },
    "eye": {
      "left": "14px",
      "top": "126px",
      "width": "238px",
      "height": "136px",
      "clip": "polygon(0px 0px, 238px 0px, 220px 110px, 0px 136px)",
      "line": "M14 126L252 126L234 236L14 262Z",
      "img": {
        "left": "-920px",
        "top": "-225px",
        "width": "1690px",
        "transformOrigin": "1036px 289px"
      }
    },
    "side": {
      "left": "244px",
      "top": "126px",
      "width": "172px",
      "height": "109px",
      "clip": "polygon(18px 0px, 172px 0px, 172px 88px, 0px 109px)",
      "line": "M262 126L416 126L416 214L244 235Z"
    },
    "bubble": {
      "left": "13px",
      "top": "260px",
      "width": "212px",
      "tail": {
        "left": "136px",
        "top": "auto",
        "bottom": "-33px",
        "transform": "scale(1, 1)"
      }
    },
    "name": {
      "left": "16px",
      "top": "500px"
    },
    "sound": {
      "left": "176px",
      "top": "204px"
    }
  }
};
