import streamlit as st

st.title("Theming & static files")

st.markdown(
    """
This app is themed by `.streamlit/config.toml`, as with `streamlit run`.
Open it in the file tree to see and edit the settings.

- **Body text** uses *Inter*, a font file hosted with the app at
  `static/Inter-Variable.woff2` and declared under `[[theme.fontFaces]]`.
- **Headings** use *Lora* and **code** uses *JetBrains Mono*, both loaded from
  Google Fonts stylesheet URLs given as `"<family>:<url>"`.
- The **primary color** is set with `primaryColor`.

The theme is read when the app starts,
so reload the page after editing `config.toml`.
"""
)

st.header("Font weights")
for weight in [300, 400, 500, 700, 900]:
    st.html(
        f'<p style="font-weight: {weight}; margin: 0">'
        f"Weight {weight}: The quick brown fox jumps over the lazy dog.</p>"
    )

st.header("Code")
st.code(
    """[[theme.fontFaces]]
family = "InterHosted"
url = "app/static/Inter-Variable.woff2"
weight = "100 900"
""",
    language="toml",
)

st.header("Static files")
st.markdown(
    """
With `server.enableStaticServing = true`, files in `static/` next to the main
script are served at `app/static/...`. This image is loaded from
`./app/static/logo.png` in Markdown:

![Stlite logo](./app/static/logo.png)
"""
)
st.image("/app/static/logo.png", caption="The same file via st.image", width=96)

st.header("Widgets")
st.slider("A slider in the primary color", 0, 100, 42)
st.button("A primary button", type="primary")
