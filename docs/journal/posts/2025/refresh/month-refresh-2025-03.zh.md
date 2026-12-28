---
title: Monthly Refresh 2025.03
created: 2025-03-31
description: 体验生活
categories:
  - refresh
slug: month-refresh-2025-03
llm: translated
comments: true
cover: "/assets/images/2025/03-services.webp"
cover_alt: "Cover photo: 03 services"
---

<!-- more -->

## 关键词

- 春天
- 阅读
- 重新跑步
- _homelab_ 搭建

## 记录

- 这个月开销不小, 使用 mac mini 运行容器的体验还是太差了, 于是, 最终决定再买一台迷你主机, 专门用来跑容器, 也是买了 64G/1T 的高配版本, 体验还不错, 只是耗电确实比 macmini 高了不少; 以及, 不知道何缘由, 决定购入了电视, 虽然已经有两个用不上的显示器了; 总体体验也还不错, 小米的 s mini 2025 55 英寸, 比想象中大很多, 搭配 PS5 很优秀.
- 算是把 cloudflare R2 利用上了, 实现了一个备份本地文件的小工具, 每天定时跑一下, 根本用不完免费的 R/W 额度, 不用担心 _HOMELAB_ 意外宕机了.
- 从 podman 换回 docker 了, 其实一直没花心思去学习 rootless 相关的概念, 以及 podman 在不同 distro 上版本不太一致, 使用起来问题蛮多, 包括很多程序都是基于 `/var/run/docker.sock` 去实现的, 以及权限上也很多奇奇怪怪的报错, 换回 docker, 虽然命令都需要 sudo, 但没有遇到任何奇怪的问题了.
- 参考偏实战的专栏重新学习 Linux 的运维排查错误相关问题, 虽然按照章节一点点往下推进了, 但是缺乏针对不同模块的最终检测, 很难说掌握了多少知识点, 看过亦是忘过…
- 3 月的天气确实无法预测, 有雨有雪, 也有接近 30 度左右的高温. 下雨天就在家蜗居了, 天气合适的时候坚持出门跑了几天, 晨跑的效果很不错, 也很适合我, 空腹跑步最棒
- 周末依旧是寿喜烧, 乱炖面为主食, 而且中午总是会吃的很撑, 下午又不会出门, 就导致一整天胃都不舒服, 这块是接下来需要调整的重点区域
- 本来总是想使用 dotenv 以及 cron 三方库来实现定时任务, 后面发现了 systemd-timer 这个神器, 虽然之前也看到很多事例, 但一直没有提起注意. 经过 copilot 的指点, 现在也能善用 systemd 了, 执行 oneshot, simple, timer 都很方便快捷, 而且也不用担心机器重启.
- 尝试搭建了 k3s cluster, 才发现需要稳定的公网 IP 才可以, tailscale 的这种 overlay 组网, 说实话还不太清楚具体的逻辑依据是什么, 后续也需要专案调查一下; 目前 docker + portainer 够用了, caddy 反向代理也很优秀, 不需要额外处理 SSL 的问题了.

## 小结

何为消费陷阱

## 回顾

- aeron in practice https://github.com/azusachino/sakuranbo — 有一点点进展
- 跑步 (也许一周两次) — 基本达成, 月累计 36KM
- gemini live 或许更频繁一些 — 完全失败
- 阅读
  - 查理之道 ❌
  - 芒格之道 ❌
  - 性心理学 ❌
  - 叔本华的治疗 ✅

## 接下来

- aeron 练习
- 阅读
  - 《性心理学》— 了解性, 以及如何掌控性冲动, 如何进行性教育等等
  - 重读《耶鲁大学公开课: 死亡》— 探讨生命与死亡的本质, 或者说基于现代人类的不同认知做探讨
  - 《群星的法则》— 星座与观星之术
  - 《园丁与木匠》— 教育之术
  - 《有毒》— 百科
- 跑步, 也许 10km
- 学习写作 (中文, 英文, 日文)
- gemini live (基于对话的联想) — 早晨例行

## 分享

- https://youtu.be/31FpW6CMmYE -- 全球政府如何投资
- https://youtu.be/8BbG1Jr94o8 -- 全球游戏产业分析
- https://www.youtube.com/watch?v=3QvisCATm6I -- 购买相机前的储备知识
  - 相机的基本参数, 以及三个档次的相机
  - 预算留出 50% 左右给镜头
- https://youtu.be/OlsvsExiaU0 -- 日本旅游景点介绍
  - 日本旅行概述 (可能的目的地)
- https://youtu.be/5fQIMcZtYtk -- いいお湯だな
- https://youtu.be/tAZGnS1FKRE -- ないばいたりてぃ
- https://youtu.be/-qSqMSsJ4AE -- おくすり
- https://www.youtube.com/watch?v=xuCn8ux2gbs -- history of the entire world (I Guess)
  - 讲故事的调子很有趣
- https://www.youtube.com/watch?v=1I1vxu5qIUM -- how does bluetooth work
  - 2.4GHz 频率
  - 49 个独立信道
  - 用跳频来减少信道拥堵
- https://www.youtube.com/watch?v=Mh5LY4Mz15o -- history of japan
- https://www.youtube.com/watch?v=rStL7niR7gs -- rules for rules
  1. 让关键支持者站在你这边
  2. 控制财宝
  3. 尽量减少关键支持者
- https://http2-explained.haxx.se/
- https://http3-explained.haxx.se/en
- 如何用 gemini deep search 总结一本书
  Deep Research 读书提示词：
  > 我很喜欢《xxxxx》这本书。请你帮我起草一份深度解读报告，让我快速、全面、深刻的理解这本书中的所有重要观点和细节，请适当举例帮助我充分理解观点。我是普通读者，但是读完书之后还是觉得理解有限，希望通过报告来加深我对本书的理解，各个层面、各个角度的理解，关键是让这本书的阅读对我这个普通读者产生更大的影响和触动。
  > 要求：
  > 1、使用中文搜索，只采纳中文资料（因为我希望你扮演一个只会中文、不会外语的人），用中文回答。
  > 2、解读报告要细致，长度至少 1 万字。
  > 3、解读深度是面向普通读者，而非学术批评。
- https://m.okjike.com/originalPosts/67db0732dc6b6d4853f6dda8
- https://httptoolkit.com/blog/what-is-x-forwarded-for/
- https://httptoolkit.com/blog/http3-quic-open-source-support-nowhere
- https://www.youtube.com/watch?v=X96zX6Ahfko -- MOTTAI - Pmaru
- https://www.youtube.com/watch?v=wo_e0EvEZn8 -- why your brain blinds you for 2 hours every day
- https://petapixel.com/2025/03/17/photographers-once-in-a-lifetime-shots-of-the-lunar-eclipse-and-aurora/
- https://www.youtube.com/watch?v=ZwEquW_Yij0 -- how to speed read
  - 真正实用的读书技巧
  1. 先建立基准 (算出自己的阅读速度)
  2. 把注意力放在页面中间的三分之一
  3. 试着每行只想两个注视点
  4. 评估自己的阅读+理解速度, 试着提升
- https://www.bilibili.com/video/BV1oUoyYTECa -- 结婚为何成为“版本”陷阱
- https://mp.weixin.qq.com/s/v7gZ7ZGYdsm6NKLYlL5uLg — 他们如此构思的未来却从未到来过
  - 不要为过去而后悔，也不要为将来而担忧，全神贯注于此刻，如此就能获得心安。
  - 无论是习惯于为过去后悔，还是为未来担忧的人，他们都过度自信。过去的事情已经过去，所有人都知道无论怎么想也改变不了即成事实，那么他们忍不住去后悔，说明他们有一种自信，可以不承认现实，可以逆转时空，可以修改因果，所以才愿意不断花时间花精力。
