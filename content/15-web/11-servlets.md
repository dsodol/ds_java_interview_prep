---
id: servlets
title: What is a servlet, and what is its life cycle?
level: medium
java: all versions
---

## Short answer

A Java class that answers HTTP requests inside a container such as Tomcat. The container creates one instance, calls `init()` once, `service()` for each request, which calls `doGet` or `doPost`, and `destroy()` at the end. Since all requests share the instance, it must be thread-safe.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.springframework.mock.web.*;
import java.io.IOException;

public class Servlets {
    static class HelloServlet extends HttpServlet {
        @Override public void init()    { System.out.println("init, once"); }
        @Override protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
            response.setContentType("text/plain");
            response.getWriter().print("Hi " + request.getParameter("name"));
        }
        @Override public void destroy() { System.out.println("destroy, once"); }
    }

    public static void main(String[] args) throws ServletException, IOException {      // normally Tomcat does this
        HelloServlet servlet = new HelloServlet();
        servlet.init(new MockServletConfig());
        for (String name : new String[] {"Ada", "Bob"}) {
            MockHttpServletRequest request = new MockHttpServletRequest("GET", "/hello");
            request.setParameter("name", name);
            MockHttpServletResponse response = new MockHttpServletResponse();
            servlet.service(request, response);
            System.out.println(response.getStatus() + " " + response.getContentAsString());
        }
        MockHttpServletResponse notAllowed = new MockHttpServletResponse();
        servlet.service(new MockHttpServletRequest("POST", "/hello"), notAllowed);
        System.out.println(notAllowed.getStatus());
        servlet.destroy();
    }
}
```

```output
init, once
200 Hi Ada
200 Hi Bob
405
destroy, once
```

**Spring MVC is built on one servlet,** the `DispatcherServlet`. So you use servlets every day without writing any.

| | Forward | Redirect |
|---|---|---|
| Who | The server, internally | The browser makes a new request |
| Address in the browser | Stays | Changes |
| Request data | Is kept | Is lost |

**Where can you store attributes?** In the request, in the session, or in the `ServletContext`, which the whole application shares.

**Filters** run before and after servlets: login, compression, logging. **Listeners** react to events, such as the end of a session.

**JSP**, pages with Java inside, are translated into servlets. You still find them in old applications. They're not used for new ones.

**`web.xml`** was the old deployment descriptor. Today, annotations such as `@WebServlet` or Spring Boot do this.

</details>

## Likely follow-ups

- **How do you load a servlet at startup?** With `loadOnStartup = 1`. Otherwise it's created with the first request.
- **What changed from `javax.servlet` to `jakarta.servlet`?** Only the package name, since Jakarta EE 9. But all the libraries have to change together.
- **What is the life cycle of a JSP?** It's translated into a servlet, compiled and loaded. After that, it lives like any servlet: one `init`, many requests, one `destroy`.

## Common trap

Storing the user in a field of the servlet. The next request overwrites it.
