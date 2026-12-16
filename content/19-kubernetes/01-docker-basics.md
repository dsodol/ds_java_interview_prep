---
id: docker-basics
title: What is a container, and how does it differ from a virtual machine?
level: easy
java: any
---

## Short answer

A container is an isolated process that shares the kernel of its host. It brings along only its files and libraries, so it starts in about a second. A virtual machine has a complete operating system with a kernel of its own. An image is the template, a container a running copy of it.

<details>
<summary><strong>Deep dive</strong></summary>

| | Container | Virtual machine |
|---|---|---|
| Kernel | Shared with the host | Its own |
| Start | About a second | Many seconds to minutes |
| Size | Megabytes | Gigabytes |
| Isolation | Good | Stronger |

Linux does this with *namespaces* (what a process can see) and *cgroups* (how much it may use).

**Terms**

| Term | Meaning |
|---|---|
| Image | Read-only template, made of layers |
| Container | A running instance with a thin writable layer |
| Registry | Store for images, such as Docker Hub |
| Volume | Storage that outlives the container |
| Tag | Name of a version, such as `shop:1.4.2` |

**Commands you should know**

```
docker build -t shop:1.4.2 .
docker run -d -p 8080:8080 --name shop shop:1.4.2
docker logs -f shop
docker exec -it shop sh
docker ps -a        docker stop shop        docker image ls
```

**What a container solves:** the same image runs on your computer, in the test environment and in production. "It works on my machine" becomes rare.

**Data inside a container is lost** when it's removed. Databases need a volume.

</details>

## Likely follow-ups

- **Is Docker the only option?** No. Podman builds and runs the same images. Kubernetes usually uses containerd.
- **How do containers talk to each other?** Through a shared network, with the name of the container as the host name.

## Common trap

Using the tag `latest` in production. Nobody knows which version is really running.
