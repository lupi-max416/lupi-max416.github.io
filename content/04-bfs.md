---
title: BFS 为什么能找到最短路？
slug: bfs
course: data-structures
order: 2
date: '2026-12-29'
summary: 跟着队列走一遍四个车站，看看第一次发现终点时为什么已经能确定最少乘车段数。
tags: [广度优先搜索, 最短路, Python]
sample: true
---

## 两条线路在 D 汇合

从 A 出发能到 B 和 C，这两站都能去 D，D 还能回到 A。假设每坐一段车都算一步，要找从 A 到 D 步数最少的路线。广度优先搜索（BFS）会先检查一步能到的站，再检查两步能到的站。

按 B、C 的顺序访问 A 的邻居，队列左端是下一次要取出的站。下表记录了每次处理完一个站之后的状态。

| 刚处理的站 | 队列 | 新发现的站 |
| --- | --- | --- |
| 尚未出发 | A | A，距离 0 |
| A | B、C | B 和 C，距离 1 |
| B | C、D | D，距离 2 |
| C | D | 无 |
| D | 空 | 无 |

## 为什么第一次发现就够了

队列先进先出。处理距离为 $k$ 的站时，新发现的邻居都被加到队尾。已经在排队的同层站点会先处理完，下一层才会轮到。因此各站被取出时，记录的距离不会下降。

还要确认这样的分层没有错过近路。从起点出发，零步能到的只有它自己。假设所有在 $k$ 步内可达的站都已在前 $k+1$ 层中被发现。任取一条长为 $k+1$ 的路线，它的倒数第二站必定在这些层里。只要把这些站的出边查完，路线的终点也一定会被发现。由此逐层推下去，能更早到达的站绝不会被拖到后面才发现。

## 用前驱把路线拼回来

发现新站时记下它是从哪一站来的。这个记录还可以兼作访问标记。等到搜索结束，从终点顺着前驱走回起点，再反转一次，就得到一条最短路线。

```python
from collections import deque

def shortest_path(graph, start, end):
    queue = deque([start])
    prev = {start: None}
    while queue:
        u = queue.popleft()
        if u == end:
            break
        for v in graph.get(u, []):
            if v not in prev:
                prev[v] = u
                queue.append(v)

    if end not in prev:
        return []
    path = []
    while end is not None:
        path.append(end)
        end = prev[end]
    return path[::-1]

graph = {"A": ["B", "C"], "B": ["D"],
         "C": ["D"], "D": ["A"]}
assert shortest_path(graph, "A", "D") == ["A", "B", "D"]
```

这里在入队时就写入 `prev`。B 发现 D 后，C 再遇到 D 就会直接跳过它。如果等到出队才标记，D 可能被重复加入队列。使用邻接表时，每个可达站点最多入队一次，每条出边最多检查一次，总时间为 $O(V+E)$。

## 留一道自测

把 A 的邻居顺序改为 C、B，结果会变吗？这次会得到 A、C、D，长度仍然是两步。最短路线可以有多条，邻居顺序决定了先找到哪一条。

如果每段乘车时间不同，步数最少的路线未必最快。要优化总时间且边权非负时，可以改用 Dijkstra 算法。
