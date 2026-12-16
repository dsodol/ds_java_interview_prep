---
id: jpa-relationships
title: What is the owning side of a relationship, and what does mappedBy mean?
level: medium
java: all versions
---

## Short answer

The owning side has the foreign key column, and only changes there are saved. `mappedBy` marks the other side as a mirror. If you only add to the list on that side, nothing is stored. So always set both sides, best in one helper method.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.persistence.*;
import java.util.*;

public class JpaRelationships {
    @Entity(name = "Album") static class Album {
        @Id Long id = 1L;
        @OneToMany(mappedBy = "album", cascade = CascadeType.ALL, orphanRemoval = true)
        List<Song> songs = new ArrayList<>();                          // the mirror

        void add(Song song) { songs.add(song); song.album = this; }    // keeps both sides in step
    }
    @Entity(name = "Song") static class Song {
        @Id Long id;
        @ManyToOne(fetch = FetchType.LAZY) Album album;                // the owner: has the column album_id
        protected Song() {}
        Song(Long id) { this.id = id; }
    }

    public static void main(String[] args) {
        try (var factory = new PersistenceConfiguration("demo").managedClass(Album.class).managedClass(Song.class)
                .property(PersistenceConfiguration.JDBC_URL, "jdbc:h2:mem:albums")
                .property(PersistenceConfiguration.SCHEMAGEN_DATABASE_ACTION, "create").createEntityManagerFactory()) {
            factory.runInTransaction(em -> {
                Album album = new Album();
                album.songs.add(new Song(1L));                         // only the mirror: the link gets lost
                album.add(new Song(2L));                               // both sides: correct
                em.persist(album);                                     // cascade saves the songs too
            });
            factory.runInTransaction(em -> {
                System.out.println("album of song 1: " + em.find(Song.class, 1L).album);
                Album album = em.find(Album.class, 1L);
                System.out.println("songs: " + album.songs.size());
                album.songs.clear();                                   // orphanRemoval deletes them
            });
            factory.runInTransaction(em -> System.out.println("rest: " + em.createQuery("select s.id from Song s", Long.class).getResultList()));
        }
    }
}
```

```output
album of song 1: null
songs: 1
rest: [1]
```

**`cascade` or `orphanRemoval`?** `CascadeType.REMOVE` deletes the songs when the *album* is deleted. `orphanRemoval` also deletes a song when it's *taken out of the list*.

**Use cascading only for real parts of a whole,** such as an order and its lines. With `@ManyToMany`, `CascadeType.REMOVE` is dangerous: deleting one student could delete the courses, and with them the links of all the others.

**Do you need the list at all?** Often only the `@ManyToOne` side is needed. For the rest there's a query: `findByAlbumId(id, pageable)`. This also works with a million rows.

</details>

## Likely follow-ups

- **What happens with `@OneToMany` without `mappedBy`?** Hibernate creates a separate link table, or runs extra `UPDATE`s if you use `@JoinColumn`.
- **`List` or `Set` for `@ManyToMany`?** `Set`. With a `List`, removing one element deletes all links and inserts the rest again.

## Common trap

Believing that `mappedBy` is on the owning side. It's on the side that does *not* have the column.
