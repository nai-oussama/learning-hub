---
title: A Route Planner
difficulty: Advanced
time: 10–14 hours
summary: Build a command-line route planner that loads a weighted road network, finds the fastest route between two places with Dijkstra and A*, plans the cheapest network to connect every town with Kruskal, and compares the algorithms on real-sized graphs.
---

Navigation apps are graph algorithms with a nice interface. In this project you'll build the core of one: load a road network, answer "fastest route from A to B", and explore how much A* speeds things up over plain Dijkstra.

## The data

Use either:

- A **generated** network: place a few thousand towns at random coordinates, and connect each to its nearest 3–5 neighbours with roads whose length is the straight-line distance times a random "winding" factor between 1.0 and 1.5.
- A **real** one: public road-network datasets (for example the DIMACS shortest-path challenge graphs) give you hundreds of thousands of nodes.

Store it as an adjacency list with weights, plus each node's coordinates.

## Commands

```text
> load roads.txt
loaded 5,000 towns and 13,742 roads
> route Ashford Brightwater
Ashford → Millbrook → Kestrel Bridge → Brightwater
total 84.2 km, 3 roads
dijkstra: 4,812 nodes settled in 3.1 ms
a*:         611 nodes settled in 0.6 ms
> network
minimum road network connecting every town: 4,999 roads, 31,240.7 km
> reachable Ashford 50
1,203 towns within 50 km
```

## A* in one paragraph

A* is Dijkstra with a sense of direction. Instead of always expanding the node with the smallest distance from the start, it expands the node with the smallest **distance from the start + estimated distance to the goal**. If the estimate never **overestimates** (straight-line distance never does, because roads can't be shorter than a straight line), A* still finds the optimal route, while exploring far fewer nodes.

## Requirements

- [ ] Load a graph from a file and report the node and edge counts
- [ ] `route A B` with Dijkstra, printing the actual path (track each node's parent), the total distance, and the number of nodes settled
- [ ] The same with A* using straight-line distance as the heuristic; show both results agree on many random pairs
- [ ] `network`: Kruskal's MST with union-find, printing the total length and edge count
- [ ] `reachable A d`: every town within distance `d`, using Dijkstra that stops early
- [ ] A benchmark over 100 random pairs: average nodes settled and time for Dijkstra vs A*, in the README
- [ ] Handle unknown town names and unreachable destinations gracefully

## Quality checklist

- [ ] Graph loading, algorithms and the command interface are separate modules
- [ ] Dijkstra stops as soon as the destination is settled
- [ ] Tests on a tiny hand-made graph where you know every answer

## Stretch goals

- [ ] **Bidirectional Dijkstra:** search from both ends at once and stop when they meet
- [ ] Add one-way roads and travel times that depend on road type
- [ ] Draw the network and a chosen route to an SVG file
