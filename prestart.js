sc.PARTY_OPTIONS.push("hexacat");

// add functionality to access entity.target in action steps. code taken from Lub's mod.
if(simplify.getMod(lqm-joern-mod) === undefined) {   
    sc.CombatProxyEntity.inject({
            onVarAccess: function (b, d) {
                if (d[1] === "targetAttrib") {
                    return this.target ? ig.vars.resolveObjectAccess(this.target.attributes, d, 2) : null;
                }
                return this.parent(b, d);
            }
        });
    sc.BasicCombatant.inject({
            onVarAccess: function (a, b) {
                return b[1] == "target" ? ig.vars.forwardEntityVarAccess(this.getTarget(), b, 2) : b[1] == "guardedHits" ? this.combo.guardedHits : this.parent(a, b)
            }
        });
}