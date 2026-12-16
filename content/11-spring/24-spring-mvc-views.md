---
id: spring-mvc-views
title: How does Spring MVC work with server-side pages?
level: medium
java: all versions
---

## Short answer

A `@Controller` fills a `Model` and returns the name of a view. The `ViewResolver` finds the template, for example Thymeleaf, which creates the HTML. `@ModelAttribute` fills an object from a form, and after a successful `POST` you redirect.

<details>
<summary><strong>Deep dive</strong></summary>

```java spring
import org.springframework.stereotype.Controller;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.ui.Model;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

public class SpringMvcViews {
    public static class SignupForm {
        private String name;
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    @Controller static class SignupController {
        @InitBinder void trim(WebDataBinder binder) {
            binder.registerCustomEditor(String.class, new org.springframework.beans.propertyeditors.StringTrimmerEditor(true));
        }
        @GetMapping("/signup") String form(Model model) { model.addAttribute("form", new SignupForm()); return "signup"; }

        @PostMapping("/signup") String submit(@ModelAttribute("form") SignupForm form, RedirectAttributes next) {
            if (form.getName() == null) return "signup";              // show the form again
            next.addFlashAttribute("message", "Welcome " + form.getName());
            return "redirect:/home";
        }
    }

    public static void main(String[] args) throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new SignupController())
                .setViewResolvers((name, locale) -> name.startsWith("redirect:")
                        ? new org.springframework.web.servlet.view.RedirectView(name.substring(9)) : (model, request, response) -> {}).build();
        System.out.println(mvc.perform(get("/signup")).andReturn().getModelAndView().getViewName());
        System.out.println(mvc.perform(post("/signup").param("name", "   ")).andReturn().getModelAndView().getViewName());
        var done = mvc.perform(post("/signup").param("name", " Ada ")).andReturn();
        System.out.println(done.getResponse().getStatus() + " " + done.getResponse().getRedirectedUrl() + " " + done.getFlashMap().get("message"));
    }
}
```

```output
signup
signup
302 /home Welcome Ada
```

**Post, redirect, get:** without the redirect, reloading the page would send the form again.

| Term | Meaning |
|---|---|
| `Model`, `ModelMap`, `ModelAndView` | Three ways to pass data to the view. `Model` is the usual one |
| `@SessionAttributes` | Keeps model objects in the session across several requests, for forms with several steps |
| Flash attribute | Survives exactly one redirect |
| `@InitBinder` | Adjusts how parameters are converted |
| `MultipartFile` | An uploaded file as a parameter |
| `DispatcherServlet` | The *front controller*: one entrance for all requests |

**Forward or redirect?** A forward stays on the server, and the address in the browser doesn't change. A redirect tells the browser to make a new request.

**Today,** many applications deliver only JSON, and a JavaScript frontend draws the page. For internal tools and simple sites, server-side pages, often together with htmx, are less work.

</details>

## Likely follow-ups

- **What are Model 1 and Model 2?** In Model 1, the page itself contains the logic. Model 2 separates the controller, model and view. That's MVC.
- **What about JSP?** The old template technology. It doesn't work well with executable JARs. Use Thymeleaf for new projects.

## Common trap

Filling an entity directly from a form. An attacker can add fields, such as `role=ADMIN`. Use a separate class with only the allowed fields.
