"""Build the display mesh from the UNAM Axolotl Atlas v2.0 (40 µm).
Pass the directory containing the MRI template and labels as the argument.
Requirements: numpy scipy nibabel scikit-image. See licenses/Axolotl.txt.
"""
from pathlib import Path
import sys, struct
import numpy as np
import nibabel as nib
from scipy import ndimage as nd
from skimage.measure import marching_cubes

def read(kind):
    image=nib.load(Path(sys.argv[1])/('axolotl_'+kind+'_40micra.nii.gz'))
    assert image.shape==(172,256,154)
    assert np.allclose(np.diag(image.affine)[:3],[-.04,-.04,.04])
    assert abs(image.affine[2,3]+3.08)<.001
    return image.get_fdata(dtype=np.float32)

# Native index order follows the label table: high X = anatomical right,
# high Y = olfactory end. The 2D preview shows anterior left and right up.
labels=read('labels_66rois')
assert np.where(labels==1)[0].mean()<np.where(labels==51)[0].mean()
assert np.where(labels==2)[1].mean()>np.where(labels==41)[1].mean()
ids,_=nd.label(labels>0)
mask=(np.bincount(ids.ravel())[ids]>50)&(ids>0)
crop=np.s_[26:146,2:250,32:129]
assert mask[crop].sum()==mask.sum()
field=nd.gaussian_filter(mask[crop].astype('f'),1.05)
level=.5
mri=read('template')[crop]
low,high=np.percentile(mri[mask[crop]],[2,92])
contrast=117+115*np.clip((mri-low)/(high-low),0,1)**.65
normal_field=np.stack(np.gradient(nd.gaussian_filter(field,.76)))
ambient=nd.gaussian_filter((field>level).astype('f'),4.2)
planes=[0,18,24,32,40,46,52,58,64,70,96]
def sample(v,p):
    return nd.map_coordinates(v,p.T,order=1)
def plane(z):
    return np.where(field[:,:,z]>level,contrast[:,:,z],0)[::-1,::-1].astype('u1').tobytes()

with open(Path(__file__).with_name('brain.bin'),'wb') as f:
    for i in range(10):
        lo,hi=planes[i:i+2]
        v,faces,_,_=marching_cubes(field[:,:,lo:hi+1],level=level,step_size=2,allow_degenerate=False)
        v[:,2]+=lo
        # Lightly relax the triangulation while preserving shared horizontal cuts.
        edges=np.vstack((faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]))
        src,dst=edges.T
        boundary=(v[:,2]==lo)|(v[:,2]==hi)
        for _ in range(3):
            avg=np.array([np.bincount(src,weights=c[dst],minlength=len(v)) for c in v.T]).T/np.maximum(1,np.bincount(src,minlength=len(v)))[:,None]
            v[~boundary]=v[~boundary]*.55+avg[~boundary]*.45
        normals=-np.stack([sample(g,v) for g in normal_field],axis=1)
        normals/=np.maximum(np.linalg.norm(normals,axis=1,keepdims=True),.00001)
        shade=np.clip((.84-sample(ambient,v))*2.4,.11,1)
        assert len(v)<65536
        mid=(lo+hi)//2
        print(i+1,lo,hi,len(v),len(faces),np.count_nonzero(np.frombuffer(plane(mid),'u1')))
        f.write(struct.pack('<5I',lo,hi,mid,len(v),len(faces)))
        f.write(np.rint(v*256).astype('<u2').tobytes())
        f.write(np.rint(normals*126).astype('i1').tobytes())
        f.write(np.rint(shade*255).astype('u1').tobytes())
        f.write(faces[:,::-1].astype('<u2').tobytes())
        f.write(plane(hi))

