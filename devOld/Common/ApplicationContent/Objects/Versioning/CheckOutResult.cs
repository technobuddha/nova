namespace Eliza.Nova.Common.ApplicationContent.Objects.Versioning
{
    /// <summary>
    /// Returned by CheckOut function to determine what happened.
    /// </summary>
    public enum CheckOutResult
    {
        /// <summary>
        /// Could not check out.
        /// </summary>
        NotCheckedOut = 0,
        /// <summary>
        /// Checked out
        /// </summary>
        CheckedOut = 1,
        /// <summary>
        /// Was already checked out, and the user is using the
        /// same useragent and user ip address.
        /// </summary>
        AlreadyCheckedOut = 2,
        /// <summary>
        /// Was already checked out, but the user is using
        /// a different useragent or user ip address.
        /// </summary>
        ChangedCheckedOut = 3,

        /// <summary>
        /// User was logged out prior to this request. Cannot check out.
        /// </summary>
        UserLoggedOut = 100
    }
}
