# LaTeX Quick Preview

Instant LaTeX preview for VS Code — no TeX installation required.

## Features

- **Instant Preview**: Right-click any `.tex` file → "Open Preview" to see a rendered preview
- **Live Updates**: Preview updates automatically as you type
- **Sidebar Navigation**: Always-visible outline with clickable section links
- **Resizable Sidebar**: Drag the edge to adjust width (120–500px)
- **Math Rendering**: Full LaTeX math support via KaTeX (equations, align, gather, etc.)
- **Figure Support**: Renders `\begin{figure}` environments with image preview
- **Table Support**: Renders `\begin{table}` and `\begin{tabular}` environments
- **Theorem Environments**: Styled rendering for theorem, lemma, proposition, definition, proof, etc.
- **Footnotes**: Numbered footnotes with clickable links
- **Citations & References**: Displays `\cite`, `\ref`, `\eqref` as styled placeholders

### Customization

- **Themes**: Dark, Light, Sepia
- **Fonts**: 20+ font choices including:
  - Serif: Georgia, Times New Roman, Palatino, Garamond, Baskerville, Merriweather, Lora, and more
  - Sans-serif: System UI, Inter, IBM Plex Sans, Roboto, Open Sans, Arial
  - Monospace: Fira Code, JetBrains Mono, Consolas, Monaco
- **Font Size**: 14px to 22px
- **Content Width**: Adjustable (enter pixels or "full")

## Installation

1. Download the `.vsix` file
2. In VS Code, open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`)
3. Run "Extensions: Install from VSIX..."
4. Select the downloaded file
5. Reload VS Code

## Usage

### Opening a Preview

**Option 1**: Right-click a `.tex` file in the Explorer → "Open Preview"

**Option 2**: Open a `.tex` file, then click the preview button in the editor title bar

**Option 3**: Open a `.tex` file, then run "LaTeX: Open Preview" from the Command Palette

### Supported LaTeX Commands

#### Document Structure
- `\title{}`, `\author{}`, `\date{}`, `\maketitle`
- `\begin{document}...\end{document}`
- `\section{}`, `\subsection{}`, `\subsubsection{}` (with `*` variants)
- `\tableofcontents` (rendered in sidebar)

#### Math
- Inline: `$...$`, `\(...\)`
- Display: `$$...$$`, `\[...\]`
- Environments: `equation`, `align`, `gather`, `multline` (with `*` variants)

#### Figures & Tables
- `\begin{figure}...\end{figure}` with `\caption{}` and `\includegraphics{}`
- `\begin{table}...\end{table}` with `\caption{}`
- `\begin{tabular}{cols}...\end{tabular}`
- Supports `\hline`, `\toprule`, `\midrule`, `\bottomrule`

#### Text Formatting
- `\textbf{}`, `\textit{}`, `\emph{}`, `\texttt{}`
- `\href{}{}`, `\url{}`
- `\footnote{}`

#### Environments
- `\begin{abstract}...\end{abstract}`
- `\begin{itemize}...\end{itemize}`, `\begin{enumerate}...\end{enumerate}`
- `\begin{theorem}...\end{theorem}`, `\begin{lemma}`, `\begin{proposition}`, `\begin{definition}`, `\begin{remark}`, `\begin{example}`, `\begin{proof}`

#### References
- `\label{}`, `\ref{}`, `\eqref{}`
- `\cite{}`, `\citep{}`, `\citet{}`

## Limitations

- **No TikZ/PGF**: Complex graphics are not supported
- **No BibTeX**: Citations show as placeholders, not resolved references
- **Approximate Layout**: No page breaks, columns, or precise float positioning
- **Images**: Must be in the same directory or subdirectory as the `.tex` file

## Author

**Piyush Panigrahi**

## License

MIT
