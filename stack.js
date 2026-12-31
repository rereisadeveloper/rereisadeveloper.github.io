// Stack the Blocks + Minecraft-style Recipe Book.
// Stack skill/certificate blocks; recipes unlock (craft) when their
// ingredients are all in the tower.
(function (root) {
  var LABELS = {
    python: "Python",
    javascript: "JavaScript",
    sql: "SQL",
    git: "Git",
    aiml: "AI / ML",
    data: "Data Analysis",
    web: "Web Design",
    dsa: "DSA",
    cyber: "Cybersecurity",
  };
  var ALL = [
    "python",
    "javascript",
    "sql",
    "git",
    "aiml",
    "data",
    "web",
    "dsa",
    "cyber",
  ];
  var RECIPES = [
    {
      id: "ai-security",
      name: "AI Security Intern",
      needs: ["python", "aiml", "cyber"],
      blurb: "Red-team LLM agents and ship security tooling.",
    },
    {
      id: "frontend",
      name: "Frontend Developer",
      needs: ["javascript", "web", "git"],
      blurb: "Ship client websites end to end.",
    },
    {
      id: "data-analyst",
      name: "Data Analyst",
      needs: ["python", "sql", "data"],
      blurb: "Query, clean, and explain the numbers.",
    },
    {
      id: "cyber-intern",
      name: "Cybersecurity Intern",
      needs: ALL.slice(),
      blurb: "The full build: every block in the tower.",
    },
  ];
  function createStack(total) {
    var stacked = [];
    return {
      total: total,
      stack: function (id) {
        if (stacked.indexOf(id) > -1 || stacked.length >= total) return false;
        stacked.push(id);
        return true;
      },
      reset: function () {
        stacked = [];
      },
      count: function () {
        return stacked.length;
      },
      isComplete: function () {
        return stacked.length === total;
      },
      list: function () {
        return stacked.slice();
      },
    };
  }
  function recipeStatus(stacked, recipe) {
    var have = recipe.needs.filter(function (n) {
      return stacked.indexOf(n) > -1;
    });
    var missing = recipe.needs.filter(function (n) {
      return stacked.indexOf(n) === -1;
    });
    return { have: have, missing: missing, unlocked: missing.length === 0 };
  }
  function unlockedRecipes(stacked) {
    return RECIPES.filter(function (r) {
      return recipeStatus(stacked, r).unlocked;
    });
  }
  function newlyUnlocked(before, after) {
    var was = unlockedRecipes(before).map(function (r) {
      return r.id;
    });
    return unlockedRecipes(after).filter(function (r) {
      return was.indexOf(r.id) === -1;
    });
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      createStack: createStack,
      RECIPES: RECIPES,
      LABELS: LABELS,
      recipeStatus: recipeStatus,
      unlockedRecipes: unlockedRecipes,
      newlyUnlocked: newlyUnlocked,
    };
  }
  if (typeof document === "undefined") return;

  document.addEventListener("DOMContentLoaded", function () {
    var tray = document.getElementById("block-tray"),
      tower = document.getElementById("block-tower"),
      count = document.getElementById("stack-count"),
      msg = document.getElementById("stack-msg"),
      reset = document.getElementById("stack-reset"),
      bar = document.getElementById("stack-bar"),
      book = document.getElementById("recipe-book"),
      hint = document.getElementById("recipe-hint"),
      crafted = document.getElementById("crafted-msg");
    if (!tray || !tower) return;
    var blocks = [].slice.call(tray.querySelectorAll(".mc-block"));
    var state = createStack(blocks.length);
    var selected = null; // recipe id currently highlighted from the book

    // Build recipe cards from RECIPES so the book and the logic never drift.
    var cards = {};
    if (book) {
      RECIPES.forEach(function (r) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "recipe-card";
        card.dataset.recipe = r.id;
        card.setAttribute("aria-pressed", "false");
        var chips = r.needs
          .map(function (n) {
            return (
              '<span class="ingredient" data-ingredient="' +
              n +
              '">' +
              LABELS[n] +
              "</span>"
            );
          })
          .join('<span class="recipe-plus" aria-hidden="true">+</span>');
        card.innerHTML =
          '<span class="recipe-result">' +
          r.name +
          "</span>" +
          '<span class="recipe-blurb">' +
          r.blurb +
          "</span>" +
          '<span class="recipe-ingredients">' +
          chips +
          "</span>" +
          '<span class="recipe-state">Locked · 0 / ' +
          r.needs.length +
          " ingredients</span>";
        card.addEventListener("click", function () {
          selected = selected === r.id ? null : r.id;
          render();
        });
        book.appendChild(card);
        cards[r.id] = card;
      });
    }

    function render(fresh) {
      count.textContent =
        state.count() + " / " + state.total + " blocks stacked";
      bar.style.width = (state.count() / state.total) * 100 + "%";
      if (state.isComplete()) {
        msg.hidden = false;
        msg.textContent = "Everything you need to be a Cybersecurity Intern.";
        tower.classList.add("complete");
      } else {
        msg.hidden = true;
        tower.classList.remove("complete");
      }

      var stacked = state.list();
      // Recipe cards: progress, crafted state, selection.
      RECIPES.forEach(function (r) {
        var card = cards[r.id];
        if (!card) return;
        var st = recipeStatus(stacked, r);
        card.classList.toggle("unlocked", st.unlocked);
        card.classList.toggle("selected", selected === r.id);
        card.setAttribute("aria-pressed", selected === r.id ? "true" : "false");
        card.querySelector(".recipe-state").textContent = st.unlocked
          ? "Crafted! Recipe unlocked"
          : "Locked · " +
            st.have.length +
            " / " +
            r.needs.length +
            " ingredients";
        [].slice
          .call(card.querySelectorAll(".ingredient"))
          .forEach(function (chip) {
            chip.classList.toggle(
              "have",
              stacked.indexOf(chip.dataset.ingredient) > -1,
            );
          });
      });

      // Highlight the selected recipe's ingredients in the tray and tower.
      var sel = RECIPES.filter(function (r) {
        return r.id === selected;
      })[0];
      blocks.forEach(function (b) {
        var needed = !!sel && sel.needs.indexOf(b.dataset.block) > -1;
        b.classList.toggle(
          "recipe-needed",
          needed && stacked.indexOf(b.dataset.block) === -1,
        );
        b.classList.toggle(
          "recipe-have",
          needed && stacked.indexOf(b.dataset.block) > -1,
        );
      });
      [].slice.call(tower.children).forEach(function (clone) {
        clone.classList.toggle(
          "recipe-have",
          !!sel && sel.needs.indexOf(clone.dataset.block) > -1,
        );
      });
      if (hint) {
        if (sel) {
          var st2 = recipeStatus(stacked, sel);
          hint.hidden = false;
          hint.textContent =
            "Recipe: " +
            sel.needs
              .map(function (n) {
                return LABELS[n];
              })
              .join(" + ") +
            " = " +
            sel.name +
            ". " +
            (st2.unlocked
              ? "Crafted — nice build."
              : "Still need: " +
                st2.missing
                  .map(function (n) {
                    return LABELS[n];
                  })
                  .join(", ") +
                ".");
        } else hint.hidden = true;
      }

      // Crafted toast when a recipe just unlocked.
      if (crafted && fresh && fresh.length) {
        crafted.hidden = false;
        crafted.textContent =
          "Crafted: " +
          fresh
            .map(function (r) {
              return r.name;
            })
            .join(" + ") +
          "!";
      } else if (crafted && !state.count()) {
        crafted.hidden = true;
      }
    }

    blocks.forEach(function (b) {
      b.addEventListener("click", function () {
        var before = state.list();
        if (!state.stack(b.dataset.block)) return;
        var clone = b.cloneNode(true);
        clone.classList.add("stacked");
        clone.removeAttribute("id");
        clone.disabled = true;
        clone.setAttribute("aria-hidden", "true");
        clone.tabIndex = -1;
        tower.appendChild(clone);
        b.disabled = true;
        b.classList.add("placed");
        render(newlyUnlocked(before, state.list()));
      });
    });
    reset.addEventListener("click", function () {
      state.reset();
      tower.innerHTML = "";
      selected = null;
      blocks.forEach(function (b) {
        b.disabled = false;
        b.classList.remove("placed");
      });
      render();
    });
    render();
  });
})(this);
