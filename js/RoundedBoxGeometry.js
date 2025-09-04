
import {
  BufferGeometry,
  Float32BufferAttribute,
  Vector3
} from 'three';

class RoundedBoxGeometry extends BufferGeometry {

  constructor( width = 1, height = 1, depth = 1, segments = 2, radius = 0.1 ) {

    super();
    this.type = 'RoundedBoxGeometry';

    this.parameters = {
      width: width,
      height: height,
      depth: depth,
      segments: segments,
      radius: radius
    };

    // helper variables

    const scope = this;

    const w = width / 2;
    const h = height / 2;
    const d = depth / 2;
    const r = Math.min( radius, w, h, d );
    const s = Math.max( 1, segments );

    // buffers

    const positions = [];
    const normals = [];
    const uvs = [];
    let i, j;

    // vertices

    const corner = new Vector3();
    const normal = new Vector3();
    const uv = new Vector3();

    const corners = [
      new Vector3( w, h, d ),
      new Vector3( w, h, - d ),
      new Vector3( w, - h, - d ),
      new Vector3( w, - h, d ),
      new Vector3( - w, h, d ),
      new Vector3( - w, h, - d ),
      new Vector3( - w, - h, - d ),
      new Vector3( - w, - h, d )
    ];

    const faces = [
      0, 3, 1, 2, // px
      4, 5, 7, 6, // nx
      0, 4, 3, 7, // py
      1, 6, 5, 2, // ny
      0, 1, 4, 5, // pz
      2, 7, 3, 6 // nz
    ];

    const faceNormals = [
      1, 0, 0,
      - 1, 0, 0,
      0, 1, 0,
      0, - 1, 0,
      0, 0, 1,
      0, 0, - 1
    ];

    const sides = [
      [ 0, 1, 3, 2 ], // px
      [ 4, 5, 7, 6 ], // nx
      [ 0, 4, 1, 5 ], // py
      [ 2, 3, 6, 7 ], // ny
      [ 0, 3, 4, 7 ], // pz
      [ 1, 2, 5, 6 ] // nz
    ];

    const uvs1 = [
      1, 1,
      0, 1,
      1, 0,
      0, 0
    ];

    const uvs2 = [
      0, 1,
      1, 1,
      0, 0,
      1, 0
    ];

    // build geometry

    for ( i = 0; i < 6; i ++ ) {

      const face = sides[ i ];
      const isPX = i === 0;
      const isNX = i === 1;
      const isPY = i === 2;
      const isNY = i === 3;
      const isPZ = i === 4;
      const isNZ = i === 5;

      const uvSide = ( isPX || isNX || isPZ || isNZ ) ? uvs1 : uvs2;

      for ( j = 0; j < 4; j ++ ) {

        corner.copy( corners[ face[ j ] ] );
        uv.set( uvSide[ j * 2 ], uvSide[ j * 2 + 1 ], 0 );

        // move corner to corner radius

        if ( isPX ) corner.x -= r;
        if ( isNX ) corner.x += r;
        if ( isPY ) corner.y -= r;
        if ( isNY ) corner.y += r;
        if ( isPZ ) corner.z -= r;
        if ( isNZ ) corner.z += r;

        // determine corner normal

        normal.set( 0, 0, 0 );

        if ( corner.x > 0 ) normal.x = 1;
        if ( corner.x < 0 ) normal.x = - 1;
        if ( corner.y > 0 ) normal.y = 1;
        if ( corner.y < 0 ) normal.y = - 1;
        if ( corner.z > 0 ) normal.z = 1;
        if ( corner.z < 0 ) normal.z = - 1;

        normal.normalize();

        // corner segments

        for ( let k = 0; k <= s; k ++ ) {

          for ( let l = 0; l <= s; l ++ ) {

            const temp = new Vector3().copy( corner );
            const tempNormal = new Vector3().copy( normal );

            temp.x += r * normal.x * ( k / s );
            temp.y += r * normal.y * ( l / s );
            temp.z += r * normal.z * Math.sqrt( 1 - ( k / s ) * ( k / s ) - ( l / s ) * ( l / s ) );

            positions.push( temp.x, temp.y, temp.z );
            normals.push( tempNormal.x, tempNormal.y, tempNormal.z );
            uvs.push( uv.x, uv.y );

          }

        }

      }

    }

    // build geometry

    const indices = [];

    for ( i = 0; i < 6; i ++ ) {

      for ( j = 0; j < s; j ++ ) {

        for ( let k = 0; k < s; k ++ ) {

          const a = i * ( s + 1 ) * ( s + 1 ) + j * ( s + 1 ) + k;
          const b = i * ( s + 1 ) * ( s + 1 ) + j * ( s + 1 ) + k + 1;
          const c = i * ( s + 1 ) * ( s + 1 ) + ( j + 1 ) * ( s + 1 ) + k;
          const d = i * ( s + 1 ) * ( s + 1 ) + ( j + 1 ) * ( s + 1 ) + k + 1;

          indices.push( a, b, d );
          indices.push( a, d, c );

        }

      }

    }

    this.setIndex( indices );
    this.setAttribute( 'position', new Float32BufferAttribute( positions, 3 ) );
    this.setAttribute( 'normal', new Float32BufferAttribute( normals, 3 ) );
    this.setAttribute( 'uv', new Float32BufferAttribute( uvs, 2 ) );

  }

  static fromJSON( data ) {

    return new RoundedBoxGeometry( data.width, data.height, data.depth, data.segments, data.radius );

  }

}

export { RoundedBoxGeometry };
