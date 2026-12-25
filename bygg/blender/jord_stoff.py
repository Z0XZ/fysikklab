"""Stoffet til jordkloden. Kartet (JORDKART) lages av jordkart.py."""
import math, os
import bpy
def jord(s):
    m = s.stoff((1, 1, 1), 0, .6); n, l = m.node_tree.nodes, m.node_tree.links; t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.environ["JORDKART"]); g, k, a, d, c = (n.new(x) for x in ("ShaderNodeNewGeometry", "ShaderNodeSeparateXYZ", "ShaderNodeMath", "ShaderNodeMath", "ShaderNodeCombineXYZ")); tk = n.new("ShaderNodeTexCoord")
    no = n.new("ShaderNodeVectorMath"); no.operation = "NORMALIZE"; l.new(tk.outputs["Object"], no.inputs[0]); l.new(no.outputs[0], k.inputs[0]); a.operation = "ARCTAN2"; l.new(k.outputs[1], a.inputs[0]); l.new(k.outputs[0], a.inputs[1]); d.operation = "ARCCOSINE"; l.new(k.outputs[2], d.inputs[0]); sk = n.new("ShaderNodeMapping"); l.new(a.outputs[0], c.inputs[0]); l.new(d.outputs[0], c.inputs[1]); l.new(c.outputs[0], sk.inputs[0]); sk.inputs["Scale"].default_value = (1 / (2 * math.pi), -1 / math.pi, 1); sk.inputs["Location"].default_value = (.5, 1, 0); l.new(sk.outputs[0], t.inputs[0]); l.new(t.outputs[0], n["Principled BSDF"].inputs["Base Color"]); return m
