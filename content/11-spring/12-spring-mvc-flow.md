---
id: spring-mvc-flow
title: What happens when an HTTP request reaches a Spring application?
level: medium
java: all versions
---

## Short answer

It passes the servlet filters, for example security. Then the `DispatcherServlet` finds the right controller method, converts the parameters, calls it, and writes the result as JSON. Exceptions go to `@ExceptionHandler` methods. Interceptors run around the controller.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.HandlerInterceptor;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

public class SpringMvcFlow {
    static class LogFilter implements Filter {
        public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws java.io.IOException, ServletException {
            System.out.println("1 filter");
            chain.doFilter(request, response);
            System.out.println("5 filter");
        }
    }
    static class TimeInterceptor implements HandlerInterceptor {
        public boolean preHandle(HttpServletRequest r, HttpServletResponse s, Object handler) {
            System.out.println("2 interceptor, knows the handler: " + handler.toString().contains("hello"));
            return true;
        }
        public void afterCompletion(HttpServletRequest r, HttpServletResponse s, Object handler, Exception e) { System.out.println("4 interceptor"); }
    }
    @RestController static class HelloController {
        @GetMapping("/hello") String hello(@RequestParam String name) { System.out.println("3 controller"); return "Hi " + name; }
    }

    public static void main(String[] args) throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new HelloController())
                .addFilters(new LogFilter()).addInterceptors(new TimeInterceptor()).build();
        System.out.println(mvc.perform(get("/hello").param("name", "Ada")).andReturn().getResponse().getContentAsString());
    }
}
```

```output
1 filter
2 interceptor, knows the handler: true
3 controller
4 interceptor
5 filter
Hi Ada
```

| | Filter | Interceptor | Aspect (AOP) |
|---|---|---|---|
| Belongs to | The servlet standard | Spring MVC | Spring |
| Sees | Request and response | Also the controller method | Any bean method |
| Good for | Security, compression, request IDs | Checks for certain controllers | Transactions, caching |

**Between steps 2 and 3,** Spring reads the JSON body, converts types and validates. If that fails, the controller isn't called, and the answer is 400.

</details>

## Likely follow-ups

- **Where does one request run?** On one thread from start to end, either from the server's pool or a virtual one.
- **Why doesn't `@ExceptionHandler` catch errors from a filter?** The filter runs outside the `DispatcherServlet`, so Spring MVC never sees them.

## Common trap

Forgetting the filters. In practice, many problems, such as a 401 or a missing CORS header, are decided before the controller is even looked for.
