using System;
using System.Collections.Generic;
using System.Diagnostics;
using Antlr4.Runtime.Misc;

namespace Antlr4CodeCompletion.Core.CodeCompletion
{
    /// <summary>
    /// </summary>
    /// <remarks>
    /// Port of antlr-c3 javascript library to c#
    /// The c3 engine is able to provide code completion candidates useful for
    /// editors with ANTLR generated parsers, independent of the actual
    /// language/grammar used for the generation.
    /// https://github.com/mike-lischke/antlr4-c3
    /// </remarks>
    [DebuggerDisplay("FollowSetsHolder: combined = {Combined} , sets = {Sets} , isExhaustive = {IsExhaustive}")]
    internal class FollowSetsHolder : IEquatable<FollowSetsHolder>
    {
        internal IntervalSet Combined { get; set; }
        internal IList<FollowSetWithPath> Sets { get; set; }
        internal bool IsExhaustive { get; set; }
        internal bool DependsOnPredicates { get; set; }

        public override bool Equals(object obj) => this.Equals(obj as FollowSetsHolder);

        public bool Equals(FollowSetsHolder other) => other != null &&
                   EqualityComparer<IntervalSet>.Default.Equals(this.Combined, other.Combined) &&
                   EqualityComparer<IList<FollowSetWithPath>>.Default.Equals(this.Sets, other.Sets) &&
                   this.IsExhaustive == other.IsExhaustive &&
                   this.DependsOnPredicates == other.DependsOnPredicates;

        public override int GetHashCode()
        {
            var hashCode = -668181302;
            hashCode = (hashCode * -1521134295) + EqualityComparer<IntervalSet>.Default.GetHashCode(this.Combined);
            hashCode = (hashCode * -1521134295) + EqualityComparer<IList<FollowSetWithPath>>.Default.GetHashCode(this.Sets);
            hashCode = (hashCode * -1521134295) + this.IsExhaustive.GetHashCode();
            hashCode = (hashCode * -1521134295) + this.DependsOnPredicates.GetHashCode();
            return hashCode;
        }
    }
}
