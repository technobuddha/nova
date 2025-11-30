namespace Eliza.CustomerDoc
{
    /// <summary>
    /// Paragraph for a customer document. Contains an indent index as well as a list of runs
    /// </summary>
    public class CustomerDocParagraph
    {
        /// <summary>
        /// Default Constructor
        /// </summary>
        public CustomerDocParagraph()
        {
            IndentIndex = 0;
            LineSpacingBefore = 0;
            LineSpacingAfter = 0;
            InsertPageBreak = false;
            IsBookmarked = false;
            IsHyperlinked = false;
            IsModuleReference = false;
            ModuleName = string.Empty;
            StyleName = string.Empty;
        }

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="indentIndex">indent index for this paragraph</param>
        public CustomerDocParagraph(int indentIndex, string styleName, bool insertPageBreak, bool isBulletList)
        {
            IndentIndex = indentIndex;
            StyleName = styleName;
            InsertPageBreak = insertPageBreak;
            IsBookmarked = false;
            IsBulletList = isBulletList;
            IsHyperlinked = false;
            IsModuleReference = false;
            ModuleName = string.Empty;
        }
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="indentIndex">indent index for this paragraph</param>
        /// <param name="run">run to add to paragraph</param>
        public CustomerDocParagraph(int indentIndex, CustomerDocRun run, string styleName, bool isBulletList = false, bool isBookmarked = false, bool isHyperlinked = false, bool isModuleReference = false, int lineSpacingBefore = 0, int lineSpacingAfter = 0, bool insertPageBreak = false)
        {
            IndentIndex = indentIndex;
            StyleName = styleName;
            InsertPageBreak = insertPageBreak;
            LineSpacingBefore = lineSpacingBefore;
            LineSpacingAfter = lineSpacingAfter;
            IsBookmarked = isBookmarked;
            IsBulletList = isBulletList;
            IsHyperlinked = isHyperlinked;
            IsModuleReference = isModuleReference;
            ModuleName = string.Empty;
            Runs.Add(run);
        }

        public string GetParagraphText()
        {
            string text = string.Empty;

            foreach ( CustomerDocRun run in Runs )
            {
                text += run.Text;
            }

            return text;
        }

        private CustomerDocRuns RunsXX = new CustomerDocRuns();

        /// <summary>
        /// List of runs contained in this paragraph
        /// </summary>
        public CustomerDocRuns Runs
        {
            get { return RunsXX; }
            set
            {
                if (value != null)
                    RunsXX = value;
            }
        }
        
        /// <summary>
        /// Count of how many 'indents' this paragraph is in the document. The generator will assign width of each indent
        /// </summary>
        public int IndentIndex { get; set; }

        /// <summary>
        /// Insert a page break after appending paragraph
        /// </summary>
        public bool InsertPageBreak { get; set; }
        /// <summary>
        /// paragraph style name
        /// </summary>
        public string StyleName { get; set; }

        /// <summary>
        /// Count of how much linespacing to add before this paragraph
        /// </summary>
        public int LineSpacingBefore { get; set; }

        /// <summary>
        /// ount of how much linespacing to add after this paragraph
        /// </summary>
        public int LineSpacingAfter { get; set; }

        /// <summary>
        /// Whether or not this text should be bookmarked
        /// </summary>
        public bool IsBookmarked { get; set; }

        /// <summary>
        /// Whether or not this text should contain a bulleted list of runs
        /// </summary>
        public bool IsBulletList { get; set; }

        /// <summary>
        /// Whether or not this text should be a hyperlink
        /// </summary>
        public bool IsHyperlinked { get; set; }

        /// <summary>
        /// Whether or not this text represents a module reference
        /// </summary>
        public bool IsModuleReference { get; set; }

        /// <summary>
        /// module name of a GoTo reference to hyperlink back to
        /// </summary>
        public string ModuleName { get; set; }
    }

}
