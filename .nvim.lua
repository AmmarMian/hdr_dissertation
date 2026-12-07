-- Commandes de compilation propres au mémoire, chargées par nvim-config-local.
-- Elles apparaissent dans la palette (`:` puis Tab, ou <leader>:) sous le
-- préfixe commun « Build ». Aucun raccourci clavier n'y est attaché.
--
-- Toutes délèguent au justfile : une seule définition des modes de
-- compilation, partagée entre le terminal et l'éditeur.

local root = vim.fn.fnamemodify(debug.getinfo(1, "S").source:sub(2), ":p:h")

---Colle la vue au bas du tampon tant que l'on n'a pas remonté soi-même.
---nvim_buf_attach ne rapporte pas la sortie d'un tampon terminal : on sonde.
local function follow_output(win)
  local timer = vim.uv.new_timer()
  -- Derniere ligne vue au tour precedent : si le curseur y est encore, c'est
  -- qu'on suivait la sortie et non qu'on a remonte volontairement dans le log.
  local seen = 0
  timer:start(
    120,
    120,
    vim.schedule_wrap(function()
      local w, buf = win.win, win.buf
      if not (w and vim.api.nvim_win_is_valid(w) and buf and vim.api.nvim_buf_is_valid(buf)) then
        timer:stop()
        if not timer:is_closing() then
          timer:close()
        end
        return
      end
      local last = vim.api.nvim_buf_line_count(buf)
      if vim.api.nvim_win_get_cursor(w)[1] >= seen then
        pcall(vim.api.nvim_win_set_cursor, w, { last, 0 })
      end
      seen = last
    end)
  )
end

---Lance une recette just dans un terminal flottant qui défile avec la sortie.
local function just(args, title)
  local cmd = { "just" }
  vim.list_extend(cmd, args)
  local snacks = require("snacks")
  -- snacks indexe ses terminaux par commande : sans fermer celui de la
  -- compilation précédente, un second appel rouvrirait son log figé au lieu
  -- de relancer just.
  local previous = snacks.terminal.get(cmd, { cwd = root, create = false })
  if previous then
    previous:close()
  end
  local win = snacks.terminal.open(cmd, {
    cwd = root,
    interactive = false, -- garde la fenêtre ouverte à la fin, pour lire le log
    win = { position = "float", title = " " .. title .. " ", title_pos = "center" },
  })
  if win then
    follow_output(win)
  end
  return win
end

---Les unités compilables, dans l'ordre du document.
---@return { name: string, title: string }[]
local function units()
  local list = {}
  for line in io.lines(root .. "/dissertation.tex") do
    if not line:match("^%s*%%") then
      local name = line:match("\\include{([^}]+)}")
      if name then
        local title = ""
        local f = io.open(root .. "/" .. name .. ".tex")
        if f then
          local body = f:read("*a")
          f:close()
          title = body:match("\\chapter%*?%s*{(.-)}") or body:match("\\section%*?%s*{(.-)}") or ""
          -- les fichiers utilisent des échappements TeX : \'e, \`a, \^o…
          title = title:gsub("\\[`'^\"]([aeiouAEIOU])", "%1"):gsub("\\%a+%s*", ""):gsub("[{}]", "")
        end
        list[#list + 1] = { name = name, title = vim.trim(title) }
      end
    end
  end
  return list
end

local function build_chapters(names)
  if #names == 0 then
    return
  end
  just({ "chapter", table.concat(names, ",") }, "just chapter " .. table.concat(names, " "))
end

vim.api.nvim_create_user_command("Build", function()
  just({ "build" }, "just build — mémoire complet")
end, { desc = "Mémoire complet (figures tikz + articles joints)" })

vim.api.nvim_create_user_command("BuildDraft", function()
  just({ "build-nopapers" }, "just build-nopapers — sans articles joints")
end, { desc = "Mémoire complet sans les articles joints" })

vim.api.nvim_create_user_command("BuildFigures", function()
  just({ "figures" }, "just figures")
end, { desc = "Régénère figures.toml et figures_parameters.tex" })

vim.api.nvim_create_user_command("BuildClean", function()
  just({ "clean" }, "just clean")
end, { desc = "Supprime les fichiers auxiliaires" })

vim.api.nvim_create_user_command("BuildChapter", function(opts)
  if #opts.fargs > 0 then
    build_chapters(opts.fargs)
    return
  end

  local items = {}
  for i, u in ipairs(units()) do
    items[#items + 1] = {
      idx = i,
      text = u.name .. " " .. u.title,
      name = u.name,
      chapter = u.title,
      file = root .. "/" .. u.name .. ".tex",
    }
  end

  require("snacks").picker.pick({
    source = "chapters",
    items = items,
    title = "Chapitres à compiler (Tab pour en cumuler)",
    sort = { fields = { "idx" } },
    format = function(item)
      return {
        { ("%-32s"):format(item.name), "Function" },
        { item.chapter, "Comment" },
      }
    end,
    confirm = function(picker)
      local selected = picker:selected({ fallback = true })
      picker:close()
      local names = vim.tbl_map(function(item)
        return item.name
      end, selected)
      vim.schedule(function()
        build_chapters(names)
      end)
    end,
  })
end, {
  nargs = "*",
  desc = "Compile un ou plusieurs chapitres (brouillon rapide)",
  complete = function(lead)
    return vim.tbl_filter(function(name)
      return name:find(lead, 1, true) == 1
    end, vim.tbl_map(function(u)
      return u.name
    end, units()))
  end,
})

-- Exposé pour pouvoir tester les fonctions internes hors de l'éditeur :
-- `local M = dofile(".nvim.lua")`. nvim-config-local ignore cette valeur.
return { just = just, units = units, follow_output = follow_output }
